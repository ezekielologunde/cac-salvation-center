import { getCall, updateCall } from "@/lib/voice/calls";
import { voiceConfig } from "@/lib/voice/config";
import { extensionVoicemailFlow, messageFlow } from "@/lib/voice/flows";
import { isUrgentConnected, twiml } from "@/lib/voice/twilio";
import { readWebhook, xml } from "@/lib/voice/webhook";

// Called when the <Dial> to a staff extension ends.
export async function POST(req: Request) {
  const hook = await readWebhook(req);
  if (!hook.ok) return hook.response;
  const { params, query } = hook;
  const callSid = params.CallSid ?? "";

  // Same rule as urgent calls: connected ONLY if the person pressed 1, so a mobile's own voicemail
  // never swallows a church call.
  const accepted = !!(await getCall(callSid))?.leader_accepted_at;
  if (isUrgentConnected(params.DialCallStatus, accepted)) {
    await updateCall(callSid, { outcome: "ext_connected" });
    return xml(twiml.response(twiml.hangup()));
  }

  await updateCall(callSid, { outcome: "ext_unanswered" });
  const ext = voiceConfig().extensions.find((e) => e.code === query.get("ext"));
  return xml(ext ? extensionVoicemailFlow(ext) : messageFlow());
}
