import "server-only";
import { voiceConfig } from "./config";
import type { CallKind } from "./calls";
import { twiml } from "./twilio";
import { GREETING, INFO, MESSAGE_PROMPT, PRAYER_PROMPT, THANKS, URGENT_HOLD, URGENT_UNAVAILABLE } from "./script";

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

/** Greeting + keypad menu. No keypress falls through to voicemail, never to a dead end. */
export function menuFlow(): string {
  return twiml.response(
    twiml.gather(abs("/api/voice/menu"), twiml.say(GREETING), 8),
    twiml.say(MESSAGE_PROMPT),
    twiml.record({
      thanksAction: abs("/api/voice/thanks"),
      statusCallback: abs("/api/voice/recorded?kind=message"),
      transcribeCallback: abs("/api/voice/transcribed?kind=message"),
    }),
    twiml.hangup(),
  );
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
