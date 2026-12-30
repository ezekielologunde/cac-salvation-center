import { after } from "next/server";
import { getCall, updateCall, upsertUrgentCall } from "@/lib/voice/calls";
import { sendUrgentMissedAlert } from "@/lib/voice/notify";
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

  await upsertUrgentCall(params, { outcome: "urgent_unanswered" });
  const from = params.From ?? "";
  // Alert NOW, not when (or if) a voicemail arrives: the caller may hang up without leaving one.
  after(() => sendUrgentMissedAlert(callSid, from));
  return xml(urgentFallbackFlow());
}
