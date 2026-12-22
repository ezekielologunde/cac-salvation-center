import { recentCallsFrom, updateCall } from "@/lib/voice/calls";
import { voiceConfig } from "@/lib/voice/config";
import { infoFlow, messageFlow, prayerFlow, urgentDialFlow, urgentFallbackFlow } from "@/lib/voice/flows";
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
    await updateCall(callSid, { menu_choice: "urgent" });
    // No leader number configured, or this number is hammering the line: still capture the message.
    const canDial = leaderNumber && recent < URGENT_DIALS_PER_CALLER_PER_HOUR;
    return xml(canDial ? urgentDialFlow(leaderNumber) : urgentFallbackFlow());
  }
  if (digit === "2") {
    await updateCall(callSid, { menu_choice: "info", outcome: "info" });
    return xml(infoFlow());
  }
  if (digit === "3") {
    await updateCall(callSid, { menu_choice: "prayer" });
    return xml(prayerFlow());
  }
  await updateCall(callSid, { menu_choice: "message" });
  return xml(messageFlow());
}
