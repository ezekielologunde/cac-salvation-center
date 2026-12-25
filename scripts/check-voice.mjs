// Checks the pure phone-line logic (Twilio signature + TwiML). Run: node scripts/check-voice.mjs
// Imports the .ts file directly, so it needs Node's built-in TypeScript stripping (Node 22.18+).
import assert from "node:assert/strict";
import {
  E164,
  escapeXml,
  isTwilioRecordingUrl,
  isUrgentConnected,
  signTwilioRequest,
  twiml,
  verifyTwilioSignature,
} from "../lib/voice/twilio.ts";

// Official example from Twilio's request-validation docs.
const token = "12345";
const url = "https://mycompany.com/myapp.php?foo=1&bar=2";
const params = {
  CallSid: "CA1234567890ABCDE",
  Caller: "+14158675310",
  Digits: "1234",
  From: "+14158675310",
  To: "+18005551212",
};
const sig = signTwilioRequest(token, url, params);
assert.equal(sig, "GvWf1cFY/Q7PnoempGyD5oXAezc=", "matches Twilio's documented signature");

assert.equal(verifyTwilioSignature(token, url, params, sig), true, "genuine request passes");
assert.equal(verifyTwilioSignature(token, url, { ...params, Digits: "9999" }, sig), false, "tampered param rejected");
assert.equal(verifyTwilioSignature(token, url + "&x=1", params, sig), false, "different URL rejected");
assert.equal(verifyTwilioSignature("wrong", url, params, sig), false, "wrong token rejected");
assert.equal(verifyTwilioSignature(token, url, params, null), false, "missing signature rejected");
assert.equal(verifyTwilioSignature("", url, params, sig), false, "empty token rejected");
assert.equal(verifyTwilioSignature(token, url, params, "short"), false, "wrong-length signature rejected");

assert.equal(E164.test("+14105551234"), true);
assert.equal(E164.test("4105551234"), false);
assert.equal(E164.test("+1410555123456789012"), false);

const sid = "ACaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
assert.equal(isTwilioRecordingUrl(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Recordings/RE123`, sid), true);
assert.equal(isTwilioRecordingUrl(`https://evil.example/2010-04-01/Accounts/${sid}/Recordings/RE123`, sid), false, "foreign host rejected");
assert.equal(isTwilioRecordingUrl(`http://api.twilio.com/2010-04-01/Accounts/${sid}/Recordings/RE123`, sid), false, "http rejected");
assert.equal(isTwilioRecordingUrl(`https://api.twilio.com/2010-04-01/Accounts/ACother/Recordings/RE123`, sid), false, "other account rejected");
assert.equal(isTwilioRecordingUrl("not a url", sid), false);

assert.equal(escapeXml(`<a href="x">&'`), "&lt;a href=&quot;x&quot;&gt;&amp;&apos;");
const out = twiml.response(twiml.say("Tom & <Jerry>"), twiml.hangup());
assert.ok(out.includes("<Say>Tom &amp; &lt;Jerry&gt;</Say>"), "say text is escaped");
assert.ok(out.startsWith('<?xml version="1.0" encoding="UTF-8"?><Response>') && out.endsWith("</Response>"));
const dial = twiml.dial({ number: "+14105551234", action: "https://x/a?b=1&c=2", screenUrl: "https://x/s", timeoutSeconds: 20 });
assert.ok(dial.includes("b=1&amp;c=2"), "attribute values are escaped");

// Urgent call: only the leader pressing 1 counts as connected, never call duration (a leader's
// carrier voicemail or an unanswered prompt can last 15+ seconds and still end "completed").
assert.equal(isUrgentConnected("completed", true), true, "accepted and completed is connected");
assert.equal(isUrgentConnected("completed", false), false, "completed but never accepted is NOT connected");
assert.equal(isUrgentConnected("no-answer", false), false);
assert.equal(isUrgentConnected("busy", true), false, "busy is not connected even if flagged");
assert.equal(isUrgentConnected(undefined, true), false);

console.log("voice checks passed");
