import { createHash, timingSafeEqual } from "node:crypto";
import { createServiceClient } from "@/lib/supabase/server";
import { updateCall } from "@/lib/voice/calls";
import { RETENTION_DAYS, VOICE_BUCKET } from "@/lib/voice/config";
import { sendVoicemailAlert } from "@/lib/voice/notify";
import { archiveRecording, deleteTwilioRecording, recordingUrlFor } from "@/lib/voice/recordings";

const sha = (s: string) => createHash("sha256").update(s).digest();
const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

/**
 * Daily maintenance (see vercel.json). Three jobs, in this order:
 *  1. Re-send alerts for voicemails whose alert never went out (every channel failed earlier).
 *  2. Retry copying audio that failed to reach the private bucket, then drop Twilio's copy.
 *  3. Retention: delete calls, transcripts and audio older than RETENTION_DAYS (Twilio's copy too).
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const given = req.headers.get("authorization") ?? "";
  if (!secret || !timingSafeEqual(sha(given), sha(`Bearer ${secret}`))) {
    return new Response("Unauthorized", { status: 401 });
  }

  const supabase = createServiceClient();
  const summary = { realerted: 0, archived: 0, purged: 0 };

  // 1) Unannounced voicemails (older than 15 min so we never race a live callback).
  const { data: unalerted, error: aErr } = await supabase
    .from("calls")
    .select("call_sid, from_number, kind, duration_seconds")
    .eq("outcome", "voicemail")
    .is("alerted_at", null)
    .lt("created_at", minutesAgo(15))
    .gte("created_at", minutesAgo(60 * 24 * 7))
    .limit(50);
  if (aErr) console.error("[voice] maintenance alert query failed:", aErr.message);
  for (const c of unalerted ?? []) {
    await sendVoicemailAlert({ callSid: c.call_sid, from: c.from_number, kind: c.kind, durationSeconds: c.duration_seconds ?? 0 });
    summary.realerted++;
  }

  // 2) Audio that never made it into the private bucket (copy failed or path never saved).
  const { data: unarchived, error: rErr } = await supabase
    .from("calls")
    .select("call_sid, recording_sid")
    .eq("outcome", "voicemail")
    .is("recording_path", null)
    .not("recording_sid", "is", null)
    .lt("created_at", minutesAgo(15))
    .gte("created_at", minutesAgo(60 * 24 * 7))
    .limit(25);
  if (rErr) console.error("[voice] maintenance archive query failed:", rErr.message);
  for (const c of unarchived ?? []) {
    if (!c.recording_sid) continue;
    const path = await archiveRecording(recordingUrlFor(c.recording_sid), c.recording_sid);
    if (path && (await updateCall(c.call_sid, { recording_path: path }))) {
      await deleteTwilioRecording(c.recording_sid);
      summary.archived++;
    }
  }

  // 2b) Twilio copies that outlived a successful archive (the transcription callback beat the path write).
  const { data: archived } = await supabase
    .from("calls")
    .select("recording_sid")
    .not("recording_path", "is", null)
    .not("recording_sid", "is", null)
    .gte("created_at", minutesAgo(60 * 24 * 3))
    .limit(50);
  for (const c of archived ?? []) if (c.recording_sid) await deleteTwilioRecording(c.recording_sid);

  // 3) Retention.
  const cutoff = new Date(Date.now() - RETENTION_DAYS * 86_400_000).toISOString();
  const { data: old, error } = await supabase
    .from("calls")
    .select("id, recording_path, recording_sid")
    .lt("created_at", cutoff)
    .limit(500);
  if (error) {
    console.error("[voice] purge query failed:", error.message);
    return new Response("Error", { status: 500 });
  }
  if (old && old.length > 0) {
    // Twilio's copy too (a no-op if it was already deleted).
    for (const r of old) if (r.recording_sid) await deleteTwilioRecording(r.recording_sid);
    const paths = old.map((r) => r.recording_path).filter((p): p is string => !!p);
    if (paths.length) {
      const { error: rmErr } = await supabase.storage.from(VOICE_BUCKET).remove(paths);
      if (rmErr) {
        // Keep the rows so a retry tomorrow still knows which files to remove.
        console.error("[voice] purge storage removal failed:", rmErr.message);
        return new Response("Error", { status: 500 });
      }
    }
    const { error: delErr } = await supabase.from("calls").delete().in("id", old.map((r) => r.id));
    if (delErr) {
      console.error("[voice] purge delete failed:", delErr.message);
      return new Response("Error", { status: 500 });
    }
    summary.purged = old.length;
  }
  return Response.json(summary);
}
