import "server-only";
import { voiceConfig } from "./config";
import type { CallKind } from "./calls";
import type { Extension } from "./extensions";
import { twiml } from "./twilio";
import {
  directory, extensionHold, extensionUnavailable, greeting, INFO, MESSAGE_PROMPT, PRAYER_PROMPT, THANKS,
  URGENT_HOLD, URGENT_UNAVAILABLE,
} from "./script";

const abs = (path: string) => `${voiceConfig().baseUrl}${path}`;

/** Prompt, beep, record. The recording callbacks carry the call kind in the query string. */
export function recordFlow(kind: CallKind, prompt: string): string {
  return twiml.response(
    twiml.say(prompt),
    twiml.record({
      thanksAction: abs("/api/voice/thanks"),
      statusCallback: abs(`/api/voice/recorded?kind=${kind}`),
      transcribeCallback: abs(`/api/voice/transcribed?kind=${kind}`),
    }),
    // Reached only if the recording action never fires (e.g. caller hung up mid-prompt).
    twiml.hangup(),
  );
}

/** Keypad prompt whose no-keypress path falls through to general voicemail, never to a dead end. */
function gatherOrMessage(gather: string): string {
  return twiml.response(
    gather,
    twiml.say(MESSAGE_PROMPT),
    twiml.record({
      thanksAction: abs("/api/voice/thanks"),
      statusCallback: abs("/api/voice/recorded?kind=message"),
      transcribeCallback: abs("/api/voice/transcribed?kind=message"),
    }),
    twiml.hangup(),
  );
}

/** Greeting + keypad menu. */
export function menuFlow(): string {
  const hasExtensions = voiceConfig().extensions.length > 0;
  return gatherOrMessage(twiml.gather(abs("/api/voice/menu"), twiml.say(greeting(hasExtensions)), 8));
}

/** Reads the staff extensions and collects three digits. `invalid` is the second and last attempt. */
export function directoryFlow(invalid = false): string {
  return gatherOrMessage(
    twiml.gather(
      abs(`/api/voice/extension${invalid ? "?retry=1" : ""}`),
      twiml.say(directory(voiceConfig().extensions, invalid)),
      8,
      3,
    ),
  );
}

/** Rings a staff member with a press-1-to-accept screen; falls back to /extension-result. */
export function extensionDialFlow(ext: Extension): string {
  return twiml.response(
    twiml.say(extensionHold(ext.name)),
    twiml.dial({
      number: ext.number,
      action: abs(`/api/voice/extension-result?ext=${ext.code}`),
      screenUrl: abs(`/api/voice/screen?ext=${ext.code}`),
      timeoutSeconds: 20,
    }),
  );
}

export function extensionVoicemailFlow(ext: Extension): string {
  return recordFlow("message", extensionUnavailable(ext.name));
}

export function infoFlow(): string {
  return recordFlow("message", INFO);
}

export function messageFlow(): string {
  return recordFlow("message", MESSAGE_PROMPT);
}

export function prayerFlow(): string {
  return recordFlow("prayer", PRAYER_PROMPT);
}

/** Rings the church leader with a press-1-to-accept screen; falls back to /urgent-result. */
export function urgentDialFlow(leaderNumber: string): string {
  return twiml.response(
    twiml.say(URGENT_HOLD),
    twiml.dial({
      number: leaderNumber,
      action: abs("/api/voice/urgent-result"),
      screenUrl: abs("/api/voice/screen"),
      timeoutSeconds: 20,
    }),
  );
}

export function urgentFallbackFlow(): string {
  return recordFlow("urgent", URGENT_UNAVAILABLE);
}

export function thanksFlow(): string {
  return twiml.response(twiml.say(THANKS), twiml.hangup());
}
