import "server-only";
import { parseExtensions } from "./extensions";
import { E164 } from "./twilio";

function list(raw: string | undefined): string[] {
  return (raw ?? "").split(",").map((s) => s.trim()).filter(Boolean);
}

/**
 * Voice-line configuration, read from environment variables only — no phone
 * number or credential is ever hard-coded in the repo.
 *
 *   TWILIO_AUTH_TOKEN / TWILIO_ACCOUNT_SID  Twilio credentials (webhook verification, recordings, SMS)
 *   TWILIO_FROM_NUMBER                      Twilio number SMS alerts are sent from (E.164)
 *   VOICE_LEADER_NUMBER                     church leader's mobile: urgent calls ring it; urgent and prayer alerts text it (E.164)
 *   VOICE_EXTENSIONS                        staff extensions, `code|name|mobile` comma-separated (see extensions.ts)
 *   VOICE_ALERT_SMS                         comma-separated E.164 numbers texted on every voicemail
 *   VOICE_ALERT_EMAILS                      comma-separated emails notified on every voicemail
 *   VOICE_PUBLIC_BASE_URL                   public origin Twilio calls (default https://www.cacsalvationcenter.org)
 *   ANTHROPIC_API_KEY                       optional — enables voicemail summary/category tagging
 *   CRON_SECRET                             protects the retention-purge route
 */
export function voiceConfig() {
  const leader = process.env.VOICE_LEADER_NUMBER?.trim() ?? "";
  return {
    authToken: process.env.TWILIO_AUTH_TOKEN ?? "",
    accountSid: process.env.TWILIO_ACCOUNT_SID ?? "",
    fromNumber: process.env.TWILIO_FROM_NUMBER ?? "",
    leaderNumber: E164.test(leader) ? leader : "",
    // A missing or malformed mobile makes the extension voicemail-only; it is never dialled.
    extensions: parseExtensions(process.env.VOICE_EXTENSIONS).map((e) => (E164.test(e.number) ? e : { ...e, number: "" })),
    alertSms: list(process.env.VOICE_ALERT_SMS).filter((n) => E164.test(n)),
    alertEmails: list(process.env.VOICE_ALERT_EMAILS),
    baseUrl: (process.env.VOICE_PUBLIC_BASE_URL ?? "https://www.cacsalvationcenter.org").replace(/\/+$/, ""),
  };
}

export const VOICE_BUCKET = "voicemails";
export const RETENTION_DAYS = 90;
