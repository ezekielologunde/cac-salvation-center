import { thanksFlow } from "@/lib/voice/flows";
import { readWebhook, xml } from "@/lib/voice/webhook";

export async function POST(req: Request) {
  const hook = await readWebhook(req);
  if (!hook.ok) return hook.response;
  return xml(thanksFlow());
}
