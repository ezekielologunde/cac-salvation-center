// Drives the real voice webhook routes with signed requests against an in-memory `calls` table, so
// the call flow (menu -> extension -> accept or voicemail -> alert) is checked end to end.
// Run: node scripts/check-voice-routes.mjs (needs Node 22.18+ for TypeScript stripping).
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";

const BASE = "https://voice.test";
const TOKEN = "test-token";
const LEADER = "+14105550109";
const PASTOR = "+14105550101";
const OFFICE = "+14105550102";
Object.assign(process.env, {
  TWILIO_AUTH_TOKEN: TOKEN, TWILIO_ACCOUNT_SID: "ACtest", TWILIO_FROM_NUMBER: "+14105550100",
  VOICE_PUBLIC_BASE_URL: BASE, VOICE_LEADER_NUMBER: LEADER, VOICE_ALERT_SMS: `+14105550108,${OFFICE}`,
});
delete process.env.RESEND_API_KEY;
delete process.env.ANTHROPIC_API_KEY;
const EXTENSIONS = `101|Pastor & Team|${PASTOR},102|Church Office|${OFFICE},103|Choir|`;

// --- stand-ins for the framework, database and network ---
const rows = new Map();
const background = [];
const texts = [];
let aiReply = null;
class Query {
  filters = [];
  constructor() { this.run = () => [...rows.values()].filter((r) => this.filters.every((f) => f(r))); }
  select() { return this; }
  eq(k, v) { this.filters.push((r) => r[k] === v); return this; }
  is(k, v) { this.filters.push((r) => (r[k] ?? null) === v); return this; }
  gte() { return this; }
  update(patch) { this.patch = patch; return this; }
  upsert(row, opts) {
    const old = rows.get(row.call_sid);
    if (!old || !opts.ignoreDuplicates) rows.set(row.call_sid, { ...old, ...row });
    return Promise.resolve({ error: null });
  }
  maybeSingle() { return Promise.resolve({ data: this.run()[0] ?? null, error: null }); }
  then(resolve) {
    const hit = this.run();
    if (this.patch) hit.forEach((r) => Object.assign(r, this.patch));
    resolve({ data: hit, count: hit.length, error: null });
  }
}
globalThis.__voice = { after: (fn) => background.push(fn), client: () => ({ from: () => new Query() }) };
globalThis.fetch = async (url, init) => {
  if (String(url).endsWith("/Messages.json")) {
    texts.push({ to: init.body.get("To"), body: init.body.get("Body") });
    return new Response("{}", { status: 201 });
  }
  if (String(url).includes("api.anthropic.com")) return Response.json({ content: [{ type: "text", text: JSON.stringify(aiReply) }] });
  return new Response("", { status: 404 });
};
console.error = () => {}; // expected noise: no audio to archive

const STUBS = {
  "server-only": "",
  "next/server": "export const after = globalThis.__voice.after;",
  resend: "export class Resend {}",
  "@/lib/supabase/server": "export const createServiceClient = globalThis.__voice.client;",
};
const root = new URL("../", import.meta.url);
registerHooks({
  resolve(spec, ctx, next) {
    if (spec in STUBS) return { url: `data:text/javascript,${encodeURIComponent(STUBS[spec])}`, shortCircuit: true };
    const base = spec.startsWith("@/") ? new URL(spec.slice(2), root) : spec.startsWith(".") ? new URL(spec, ctx.parentURL) : null;
    if (base && !existsSync(base) && existsSync(new URL(`${base.href}.ts`))) return next(`${base.href}.ts`, ctx);
    return next(base ? base.href : spec, ctx);
  },
});

const { signTwilioRequest } = await import("../lib/voice/twilio.ts");
const { parseExtensions } = await import("../lib/voice/extensions.ts");

async function post(path, params, signature) {
  const { POST } = await import(new URL(`app/api/voice/${path.split("?")[0]}/route.ts`, root));
  const res = await POST(new Request(`${BASE}/api/voice/${path}`, {
    method: "POST",
    headers: { "x-twilio-signature": signature ?? signTwilioRequest(TOKEN, `${BASE}/api/voice/${path}`, params) },
    body: new URLSearchParams(params),
  }));
  const body = await res.text();
  while (background.length) await background.shift()();
  return { status: res.status, body };
}
let n = 0;
async function call(from = `+1443555${String(1000 + ++n)}`) {
  const p = { CallSid: `CA${++n}`, From: from, To: "+14105550100" };
  return { p, row: () => rows.get(p.CallSid), greeting: (await post("incoming", p)).body };
}

// --- parsing ---
assert.deepEqual(parseExtensions(undefined), []);
assert.deepEqual(
  parseExtensions(" 101 | Pastor | +1 ,911|Nope|+1,988|Nope|+1,12|Short|+1,1234|Long|+1,102||+1,101|Again|+2,,103|Choir").map((e) => [e.code, e.name, e.number]),
  [["101", "Pastor", "+1"], ["103", "Choir", ""]],
  "bad, reserved and duplicate codes are skipped without losing the good ones",
);

// --- no extensions configured: the menu is exactly what it was ---
{
  delete process.env.VOICE_EXTENSIONS;
  const c = await call();
  assert.ok(!c.greeting.includes("press 5"), "option 5 is not offered without extensions");
  assert.match((await post("menu", { ...c.p, Digits: "5" })).body, /<Record/, "5 falls back to voicemail");
}
process.env.VOICE_EXTENSIONS = EXTENSIONS;

// --- existing options still work, still one keypress ---
{
  const c = await call();
  assert.match(c.greeting, /numDigits="1"/);
  assert.match(c.greeting, /press 5/);
  const urgent = (await post("menu", { ...c.p, Digits: "1" })).body;
  assert.ok(urgent.includes("+14105550109") && urgent.includes(`${BASE}/api/voice/screen"`), "urgent rings the leader");
  assert.match((await post("screen", c.p)).body, /Urgent call/);
  assert.match((await post("menu", { ...c.p, Digits: "3" })).body, /kind=prayer/);
}

// --- answered extension ---
{
  const c = await call();
  const dir = (await post("menu", { ...c.p, Digits: "5" })).body;
  assert.match(dir, /numDigits="3"/);
  assert.ok(dir.includes("For Pastor &amp; Team, 1 0 1."), "directory is read out and escaped");
  assert.match(dir, /<\/Gather>.*<Record/, "no keypress falls through to voicemail");
  const dial = (await post("extension", { ...c.p, Digits: "101" })).body;
  assert.ok(dial.includes(`>${PASTOR}</Number>`) && dial.includes("extension-result?ext=101"));
  const screen = (await post("screen?ext=101", c.p)).body;
  assert.ok(screen.includes("Pastor &amp; Team") && !screen.includes("Urgent"));
  await post("screen-accept", { CallSid: "CAleg", ParentCallSid: c.p.CallSid, Digits: "1" });
  assert.match((await post("extension-result?ext=101", { ...c.p, DialCallStatus: "completed" })).body, /<Response><Hangup\/>/);
  assert.equal(c.row().outcome, "ext_connected");
  assert.equal(c.row().menu_choice, "ext:101");
}

// --- a mobile's own voicemail picks up (completed, nobody pressed 1): church voicemail, owner told ---
for (const [code, name, expected] of [
  ["101", "Pastor & Team", [PASTOR, "+14105550108", OFFICE]],
  ["102", "Church Office", ["+14105550108", OFFICE]], // owner is already on the staff list: one text
]) {
  const c = await call();
  await post("extension", { ...c.p, Digits: code });
  const vm = (await post(`extension-result?ext=${code}`, { ...c.p, DialCallStatus: "completed" })).body;
  assert.match(vm, /is not available right now.*<Record/);
  assert.equal(c.row().outcome, "ext_unanswered");
  texts.length = 0;
  await post("recorded?kind=message", { CallSid: c.p.CallSid, RecordingStatus: "completed", RecordingDuration: "12", RecordingSid: "RE1" });
  assert.equal(c.row().outcome, "voicemail");
  assert.deepEqual(texts.map((t) => t.to).sort(), [...expected].sort());
  assert.ok(texts[0].body.startsWith(`New voicemail for ${name} (ext. ${code})`), texts[0].body);
}

// --- general voicemail does not text extension owners ---
{
  const c = await call();
  await post("menu", { ...c.p, Digits: "4" });
  texts.length = 0;
  await post("recorded?kind=message", { CallSid: c.p.CallSid, RecordingStatus: "completed", RecordingDuration: "5", RecordingSid: "RE2" });
  assert.ok(texts.length === 2 && !texts.some((t) => t.to === PASTOR || t.to === LEADER));
}

// --- prayer and urgent voicemails, and a missed urgent call, also text the church leader ---
for (const [digit, kind] of [["3", "prayer"], ["1", "urgent"]]) {
  const c = await call();
  await post("menu", { ...c.p, Digits: digit });
  if (kind === "urgent") {
    texts.length = 0;
    await post("urgent-result", { ...c.p, DialCallStatus: "no-answer" });
    assert.ok(texts.some((t) => t.to === LEADER && t.body.startsWith("URGENT call not answered")));
  }
  texts.length = 0;
  await post(`recorded?kind=${kind}`, { CallSid: c.p.CallSid, RecordingStatus: "completed", RecordingDuration: "9", RecordingSid: "RE3" });
  assert.deepEqual(texts.map((t) => t.to).sort(), [LEADER, "+14105550108", OFFICE].sort(), `${kind} reaches the leader and staff`);
}

// --- the first insert was lost: a missed urgent call is still recorded and still alerts ---
{
  const c = await call();
  rows.delete(c.p.CallSid);
  assert.match((await post("menu", { ...c.p, Digits: "1" })).body, /<Dial/);
  assert.equal(c.row()?.from_number, c.p.From, "pressing 1 restores the row before the leader is rung");
  rows.delete(c.p.CallSid);
  texts.length = 0;
  await post("urgent-result", { ...c.p, DialCallStatus: "no-answer" });
  assert.equal(c.row()?.outcome, "urgent_unanswered");
  assert.ok(texts.some((t) => t.to === LEADER && t.body.includes(c.p.From)), "leader is told who called");
}
{
  const leader = process.env.VOICE_LEADER_NUMBER;
  process.env.VOICE_LEADER_NUMBER = "";
  const c = await call();
  rows.delete(c.p.CallSid);
  texts.length = 0;
  await post("menu", { ...c.p, Digits: "1" });
  process.env.VOICE_LEADER_NUMBER = leader;
  assert.equal(c.row()?.outcome, "urgent_unanswered");
  assert.ok(texts.length > 0, "an urgent call that could not be rung through still alerts staff");
}

// --- a voicemail the AI reads as urgent texts the leader too, without the caller's words ---
{
  const c = await call();
  await post("menu", { ...c.p, Digits: "4" });
  process.env.ANTHROPIC_API_KEY = "test";
  aiReply = { category: "pastoral", urgent: true, summary: "SECRET" };
  texts.length = 0;
  await post("transcribed?kind=message", { CallSid: c.p.CallSid, TranscriptionStatus: "completed", TranscriptionText: "help" });
  delete process.env.ANTHROPIC_API_KEY;
  assert.ok(texts.some((t) => t.to === LEADER), "leader is told");
  assert.ok(!texts.some((t) => t.body.includes("SECRET")), "the summary never goes out by text");
}

// --- voicemail-only extension, wrong extension, repeat caller, forged request ---
{
  const c = await call();
  const choir = (await post("extension", { ...c.p, Digits: "103" })).body;
  assert.ok(choir.includes("Choir is not available") && !choir.includes("<Dial"));
  const wrong = (await post("extension", { ...c.p, Digits: "999" })).body;
  assert.ok(wrong.includes("not a valid extension") && wrong.includes("extension?retry=1"));
  const again = (await post("extension?retry=1", { ...c.p, Digits: "999" })).body;
  assert.ok(again.includes("<Record") && !again.includes("<Gather"), "second miss goes to voicemail");
}
{
  const from = "+14435559999";
  for (let i = 0; i < 5; i++) {
    const c = await call(from);
    assert.match((await post("extension", { ...c.p, Digits: "101" })).body, /<Dial/);
  }
  const c = await call(from);
  assert.ok(!(await post("extension", { ...c.p, Digits: "101" })).body.includes("<Dial"), "sixth call in an hour is not rung through");
  assert.equal((await post("extension", { ...c.p, Digits: "101" }, "forged")).status, 403);
  assert.equal((await post("extension-result?ext=101", c.p, "forged")).status, 403);
}

console.log("voice route checks passed");
