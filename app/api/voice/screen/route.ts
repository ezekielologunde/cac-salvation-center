import { twiml } from "@/lib/voice/twilio";
import { extensionScreen, SCREEN_PROMPT } from "@/lib/voice/script";
import { voiceConfig } from "@/lib/voice/config";
import { readWebhook, xml } from "@/lib/voice/webhook";

// Runs on the LEADER's phone leg of an urgent call, or a staff member's leg of an extension call
// (?ext=101): they must press 1 to accept, so a mobile's voicemail or a wrong number never gets bridged to a caller in crisis.
export async function POST(req: Request) {
  const hook = await readWebhook(req);
  if (!hook.ok) return hook.response;

  const { baseUrl, extensions } = voiceConfig();
  const ext = extensions.find((e) => e.code === hook.query.get("ext"));
  const prompt = ext ? extensionScreen(ext.name) : SCREEN_PROMPT;

  return xml(
    twiml.response(
      twiml.gather(`${baseUrl}/api/voice/screen-accept`, twiml.say(prompt), 8),
      twiml.hangup(),
    ),
  );
}
