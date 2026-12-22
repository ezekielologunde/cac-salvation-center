import { logCall } from "@/lib/voice/calls";
import { menuFlow } from "@/lib/voice/flows";
import { readWebhook, xml } from "@/lib/voice/webhook";

// Twilio voice webhook: a forwarded, unanswered call from either church line lands here.
export async function POST(req: Request) {
  const hook = await readWebhook(req);
  if (!hook.ok) return hook.response;
  const { params } = hook;

  if (params.CallSid) {
    await logCall({
      call_sid: params.CallSid,
      from_number: (params.From ?? "").slice(0, 40),
      to_number: (params.To ?? "").slice(0, 40),
      forwarded_from: params.ForwardedFrom ? params.ForwardedFrom.slice(0, 40) : null,
    });
  }
  return xml(menuFlow());
}
