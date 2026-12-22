import { after } from "next/server";
import { claimAlert, getCall, releaseAlert, updateCall } from "@/lib/voice/calls";
import { alertStaff } from "@/lib/voice/alerts";
import { urgentFallbackFlow } from "@/lib/voice/flows";
import { isUrgentConnected, twiml } from "@/lib/voice/twilio";
import { readWebhook, xml } from "@/lib/voice/webhook";

// Called when the urgent <Dial> to the church leader ends.
export async function POST(req: Request) {
  const hook = await readWebhook(req);
  if (!hook.ok) return hook.response;
  const { params } = hook;
  const callSid = params.CallSid ?? "";

  // Connected ONLY if the leader pressed 1 on the screening prompt. If the database can't say
  // (row missing, outage) we assume NOT connected: the worst case is an extra alert and a voicemail
  // prompt, never a caller in crisis hung up on.
  const accepted = !!(await getCall(callSid))?.leader_accepted_at;
  if (isUrgentConnected(params.DialCallStatus, accepted)) {
    await updateCall(callSid, { outcome: "urgent_connected" });
    return xml(twiml.response(twiml.hangup()));
  }

  await updateCall(callSid, { outcome: "urgent_unanswered" });
  const from = params.From ?? "unknown number";
  after(async () => {
    // Alert NOW, not when (or if) a voicemail arrives: the caller may hang up without leaving one.
    if (await claimAlert(callSid, "urgent_alerted_at")) {
      const delivered = await alertStaff("URGENT call not answered", [
        `Someone pressed 1 for urgent pastoral help from ${from} and the leader did not pick up.`,
        "Please call them back.",
      ]);
      if (!delivered) await releaseAlert(callSid, "urgent_alerted_at");
    }
  });
  return xml(urgentFallbackFlow());
}
