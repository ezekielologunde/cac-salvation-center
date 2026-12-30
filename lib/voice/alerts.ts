import "server-only";
import { Resend } from "resend";
import { SITE_URL } from "@/lib/site";
import { voiceConfig } from "./config";

const FROM = "CAC Salvation Center <noreply@cacsalvationcenter.org>";
const ADMIN_URL = `${SITE_URL}/admin/calls`;

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

async function sendSms(to: string, body: string): Promise<boolean> {
  const cfg = voiceConfig();
  if (!cfg.accountSid || !cfg.authToken || !cfg.fromNumber) return false;
  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${cfg.accountSid}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${cfg.accountSid}:${cfg.authToken}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ To: to, From: cfg.fromNumber, Body: body.slice(0, 600) }),
    });
    if (!res.ok) console.error("[voice] SMS failed with status", res.status);
    return res.ok;
  } catch (e) {
    console.error("[voice] SMS failed:", e instanceof Error ? e.message : e);
    return false;
  }
}

async function sendEmail(subject: string, lines: string[]): Promise<boolean> {
  const cfg = voiceConfig();
  const key = process.env.RESEND_API_KEY;
  if (!key || cfg.alertEmails.length === 0) return false;
  const html = `<!DOCTYPE html><html><body style="font-family:sans-serif;max-width:560px;margin:32px auto;color:#1B130E">
<p style="font-size:18px;font-weight:700;margin:0 0 16px">${escapeHtml(subject)}</p>
${lines.map((l) => `<p style="margin:0 0 10px;line-height:1.6">${escapeHtml(l)}</p>`).join("")}
<p style="margin:20px 0 0"><a href="${ADMIN_URL}" style="color:#D62828;font-weight:700">Open the call log</a></p>
</body></html>`;
  try {
    const { error } = await new Resend(key).emails.send({ from: FROM, to: cfg.alertEmails, subject, html });
    if (error) console.error("[voice] alert email failed:", error.message);
    return !error;
  } catch (e) {
    console.error("[voice] alert email failed:", e instanceof Error ? e.message : e);
    return false;
  }
}

/**
 * Text + email, every recipient, independently — one failing channel never blocks the other.
 * Returns true if at least one channel delivered, so callers can release a claim and retry later.
 *
 * `smsLines` defaults to `lines`. Pass `[]` for text derived from caller speech (e.g. an AI
 * summary): that stays in the email and the admin page, and never goes out as an SMS from the
 * church's own number. `sms: false` sends email only (per-caller SMS cooldown). `extraSms` adds
 * numbers for this alert only, e.g. the owner of the extension that was called; blanks are ignored.
 */
export async function alertStaff(
  subject: string,
  lines: string[],
  opts: { smsLines?: string[]; sms?: boolean; extraSms?: string[] } = {},
): Promise<boolean> {
  const cfg = voiceConfig();
  const smsText = `${subject}. ${(opts.smsLines ?? lines).join(" ")} ${ADMIN_URL}`.replace(/\s+/g, " ");
  const sends: Promise<boolean>[] = [sendEmail(subject, lines)];
  if (opts.sms !== false) sends.push(...[...new Set([...cfg.alertSms, ...(opts.extraSms ?? []).filter(Boolean)])].map((n) => sendSms(n, smsText)));
  const results = await Promise.all(sends);
  return results.some(Boolean);
}
