import { updateCall } from "@/lib/voice/calls";
import { twiml } from "@/lib/voice/twilio";
import { readWebhook, xml } from "@/lib/voice/webhook";

export async function POST(req: Request) {
  const hook = await readWebhook(req);
  if (!hook.ok) return hook.response;
  const { params } = hook;

  if (params.Digits === "1") {
    // The leader (or the staff member at an extension) pressed 1: record it on the CALLER's row (the screening leg is a child call), so
    // /urgent-result and /extension-result can tell a real accepted call from a voicemail or an unanswered prompt.
    if (params.ParentCallSid) {
      await updateCall(params.ParentCallSid, { leader_accepted_at: new Date().toISOString() });
    }
    // An empty <Response/> on the screening leg connects the leader to the waiting caller.
    return xml(twiml.response());
  }
  return xml(twiml.response(twiml.hangup()));
}
