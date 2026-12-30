import { after } from "next/server";
import { recentCallsFrom, updateCall, upsertUrgentCall } from "@/lib/voice/calls";
import { sendUrgentMissedAlert } from "@/lib/voice/notify";
import { voiceConfig } from "@/lib/voice/config";
import { directoryFlow, infoFlow, messageFlow, prayerFlow, urgentDialFlow, urgentFallbackFlow } from "@/lib/voice/flows";
import { readWebhook, xml } from "@/lib/voice/webhook";

// One number can ring the leader's mobile at most this many times an hour; beyond that the caller
// still gets the urgent voicemail path (and staff are still alerted), just no more live rings.
const URGENT_DIALS_PER_CALLER_PER_HOUR = 3;

export async function POST(req: Request) {
  const hook = await readWebhook(req);
  if (!hook.ok) return hook.response;
  const { params } = hook;
  const digit = params.Digits ?? "";
  const callSid = params.CallSid ?? "";

  if (digit === "1") {
    const { leaderNumber } = voiceConfig();
    const recent = await recentCallsFrom(params.From ?? "", "urgent");
    await upsertUrgentCall(params);
    // No leader number configured, or this number is hammering the line: still capture the message.
    if (leaderNumber && recent < URGENT_DIALS_PER_CALLER_PER_HOUR) return xml(urgentDialFlow(leaderNumber));
    // Never dialed, so /urgent-result won't run: record the missed urgent call and alert staff here.
    await upsertUrgentCall(params, { outcome: "urgent_unanswered" });
    const from = params.From ?? "";
    after(() => sendUrgentMissedAlert(callSid, from));
    return xml(urgentFallbackFlow());
  }
  if (digit === "2") {
    await updateCall(callSid, { menu_choice: "info", outcome: "info" });
    return xml(infoFlow());
  }
  if (digit === "3") {
    await updateCall(callSid, { menu_choice: "prayer" });
    return xml(prayerFlow());
  }
  if (digit === "5" && voiceConfig().extensions.length > 0) return xml(directoryFlow());
  await updateCall(callSid, { menu_choice: "message" });
  return xml(messageFlow());
}
