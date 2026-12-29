// Self-contained (no project imports) so scripts/check-voice.mjs can import it directly.
import { createHmac, timingSafeEqual } from "node:crypto";

/** Twilio request signature: base64(HMAC-SHA1(authToken, url + sorted key+value pairs)). */
export function signTwilioRequest(
  authToken: string,
  url: string,
  params: Record<string, string>,
): string {
  const data = Object.keys(params)
    .sort()
    .reduce((acc, key) => acc + key + params[key], url);
  return createHmac("sha1", authToken).update(data).digest("base64");
}

export function verifyTwilioSignature(
  authToken: string,
  url: string,
  params: Record<string, string>,
  signature: string | null,
): boolean {
  if (!authToken || !signature) return false;
  const expected = Buffer.from(signTwilioRequest(authToken, url, params));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/**
 * Did the leader actually take the urgent call? ONLY if they pressed 1 on the screening prompt
 * (recorded as `accepted`). Call duration is deliberately not used: it includes the screening
 * prompt, so a leader's carrier voicemail or an unanswered prompt can look like a long call.
 * Mistaking a live caller for "connected" is the costly error, so anything uncertain is false.
 */
export function isUrgentConnected(dialCallStatus: string | undefined, accepted: boolean): boolean {
  return dialCallStatus === "completed" && accepted === true;
}

/** E.164 phone number, e.g. +14105551234. */
export const E164 = /^\+[1-9]\d{7,14}$/;

/** Only ever send our Twilio credentials to Twilio's own recordings endpoint for our own account. */
export function isTwilioRecordingUrl(url: string, accountSid: string): boolean {
  try {
    const u = new URL(url);
    return (
      u.protocol === "https:" &&
      u.hostname === "api.twilio.com" &&
      u.pathname.startsWith(`/2010-04-01/Accounts/${accountSid}/Recordings/`)
    );
  } catch {
    return false;
  }
}

export function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Minimal TwiML builders. Every dynamic value is XML-escaped. */
export const twiml = {
  response: (...parts: string[]) =>
    `<?xml version="1.0" encoding="UTF-8"?><Response>${parts.join("")}</Response>`,
  say: (text: string) => `<Say>${escapeXml(text)}</Say>`,
  pause: (seconds: number) => `<Pause length="${Math.max(1, Math.min(10, Math.floor(seconds)))}"/>`,
  hangup: () => `<Hangup/>`,
  gather: (action: string, inner: string, timeoutSeconds = 6, numDigits = 1) =>
    `<Gather input="dtmf" numDigits="${numDigits}" timeout="${timeoutSeconds}" action="${escapeXml(action)}" method="POST">${inner}</Gather>`,
  record: (opts: {
    thanksAction: string;
    statusCallback: string;
    transcribeCallback: string;
    maxLength?: number;
  }) =>
    `<Record maxLength="${opts.maxLength ?? 120}" playBeep="true" finishOnKey="#" timeout="6" action="${escapeXml(opts.thanksAction)}" method="POST" recordingStatusCallback="${escapeXml(opts.statusCallback)}" recordingStatusCallbackMethod="POST" recordingStatusCallbackEvent="completed" transcribe="true" transcribeCallback="${escapeXml(opts.transcribeCallback)}"/>`,
  dial: (opts: { number: string; action: string; screenUrl: string; timeoutSeconds: number }) =>
    `<Dial timeout="${opts.timeoutSeconds}" answerOnBridge="true" action="${escapeXml(opts.action)}" method="POST"><Number url="${escapeXml(opts.screenUrl)}" method="POST">${escapeXml(opts.number)}</Number></Dial>`,
};
