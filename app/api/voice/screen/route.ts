import { twiml } from "@/lib/voice/twilio";
import { SCREEN_PROMPT } from "@/lib/voice/script";
import { voiceConfig } from "@/lib/voice/config";
import { readWebhook, xml } from "@/lib/voice/webhook";

// Runs on the LEADER's phone leg of an urgent call: the leader must press 1 to accept,
// so a leader's voicemail or a wrong number never gets bridged to a caller in crisis.
export async function POST(req: Request) {
  const hook = await readWebhook(req);
  if (!hook.ok) return hook.response;

  return xml(
    twiml.response(
      twiml.gather(`${voiceConfig().baseUrl}/api/voice/screen-accept`, twiml.say(SCREEN_PROMPT), 8),
      twiml.hangup(),
    ),
  );
}
