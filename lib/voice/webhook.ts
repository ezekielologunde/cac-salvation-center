import "server-only";
import { rateLimit } from "@/lib/rateLimit";
import { voiceConfig } from "./config";
import { verifyTwilioSignature } from "./twilio";

export type WebhookResult =
  | { ok: true; params: Record<string, string>; query: URLSearchParams }
  | { ok: false; response: Response };

const fail = (status: number, msg: string): WebhookResult => ({
  ok: false,
  response: new Response(msg, { status }),
});

/**
 * Every voice webhook goes through this. Rejects anything that is not a
 * genuine, signed Twilio request BEFORE any work is done.
 */
export async function readWebhook(req: Request): Promise<WebhookResult> {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon";
  if (!rateLimit(`voice:${ip}`, 1200, 60_000)) return fail(429, "Too many requests");

  const cfg = voiceConfig();
  if (!cfg.authToken) {
    console.error("[voice] TWILIO_AUTH_TOKEN is not set; refusing webhook");
    return fail(503, "Voice line not configured");
  }

  const raw = await req.text();
  if (raw.length > 20_000) return fail(413, "Payload too large");
  const params = Object.fromEntries(new URLSearchParams(raw)) as Record<string, string>;

  const u = new URL(req.url);
  // Twilio signs the exact public URL it was configured with, query string included.
  const publicUrl = cfg.baseUrl + u.pathname + u.search;
  if (!verifyTwilioSignature(cfg.authToken, publicUrl, params, req.headers.get("x-twilio-signature"))) {
    return fail(403, "Invalid signature");
  }
  return { ok: true, params, query: u.searchParams };
}

export function xml(body: string): Response {
  return new Response(body, { status: 200, headers: { "Content-Type": "text/xml; charset=utf-8" } });
}
