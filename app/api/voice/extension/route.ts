import { recentCallsFrom, updateCall } from "@/lib/voice/calls";
import { voiceConfig } from "@/lib/voice/config";
import { extensionChoice } from "@/lib/voice/extensions";
import { directoryFlow, extensionDialFlow, extensionVoicemailFlow, messageFlow } from "@/lib/voice/flows";
import { readWebhook, xml } from "@/lib/voice/webhook";

// One number can ring the same extension at most this many times an hour; beyond that the caller
// goes straight to that extension's voicemail.
const DIALS_PER_CALLER_PER_HOUR = 5;

// The caller typed a 3-digit extension. Only numbers from VOICE_EXTENSIONS are ever dialled.
export async function POST(req: Request) {
  const hook = await readWebhook(req);
  if (!hook.ok) return hook.response;
  const { params, query } = hook;
  const callSid = params.CallSid ?? "";

  const ext = voiceConfig().extensions.find((e) => e.code === params.Digits);
  if (!ext) {
    // One more chance, then general voicemail, so nobody loops or hits a dead end.
    if (query.get("retry") !== "1") return xml(directoryFlow(true));
    await updateCall(callSid, { menu_choice: "message" });
    return xml(messageFlow());
  }

  const choice = extensionChoice(ext.code);
  const recent = await recentCallsFrom(params.From ?? "", choice);
  await updateCall(callSid, { menu_choice: choice });
  if (ext.number && recent < DIALS_PER_CALLER_PER_HOUR) return xml(extensionDialFlow(ext));
  await updateCall(callSid, { outcome: "ext_unanswered" });
  return xml(extensionVoicemailFlow(ext));
}
