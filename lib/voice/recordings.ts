import "server-only";
import { createServiceClient } from "@/lib/supabase/server";
import { VOICE_BUCKET, voiceConfig } from "./config";
import { isTwilioRecordingUrl } from "./twilio";

const MAX_BYTES = 15 * 1024 * 1024;
const SID = /^RE[0-9a-f]{32}$/i;

const authHeader = () => {
  const cfg = voiceConfig();
  return "Basic " + Buffer.from(`${cfg.accountSid}:${cfg.authToken}`).toString("base64");
};

/** Canonical Twilio URL for one of our recordings, built from the SID (never from caller input). */
export function recordingUrlFor(recordingSid: string): string {
  return `https://api.twilio.com/2010-04-01/Accounts/${voiceConfig().accountSid}/Recordings/${recordingSid}`;
}

/**
 * Copies a Twilio recording into the PRIVATE Supabase bucket. Returns the storage path, or null on
 * any failure (Twilio's copy is untouched in that case). Deleting Twilio's copy is a separate step,
 * done only after the path is safely saved on the call row.
 */
export async function archiveRecording(recordingUrl: string, recordingSid: string): Promise<string | null> {
  const cfg = voiceConfig();
  if (!SID.test(recordingSid) || !isTwilioRecordingUrl(recordingUrl, cfg.accountSid)) {
    console.error("[voice] refusing recording with unexpected sid/url");
    return null;
  }
  try {
    const audio = await fetch(`${recordingUrl}.mp3`, { headers: { Authorization: authHeader() } });
    if (!audio.ok) {
      console.error("[voice] recording download failed with status", audio.status);
      return null;
    }
    const bytes = Buffer.from(await audio.arrayBuffer());
    if (bytes.length === 0 || bytes.length > MAX_BYTES) {
      console.error("[voice] recording has unexpected size", bytes.length);
      return null;
    }
    const path = `${new Date().getUTCFullYear()}/${recordingSid}.mp3`;
    const { error } = await createServiceClient()
      .storage.from(VOICE_BUCKET)
      .upload(path, bytes, { contentType: "audio/mpeg", upsert: true });
    if (error) {
      console.error("[voice] recording upload failed:", error.message);
      return null;
    }
    return path;
  } catch (e) {
    console.error("[voice] archiveRecording failed:", e instanceof Error ? e.message : e);
    return null;
  }
}

/**
 * Removes Twilio's copy. Call only once the Supabase copy is recorded on the call row.
 * Returns true when the recording is gone (deleted now, or already absent: 404), false when it may
 * still exist at Twilio so the caller can keep what it needs to retry.
 */
export async function deleteTwilioRecording(recordingSid: string): Promise<boolean> {
  if (!SID.test(recordingSid)) return true; // not a recording we could ever have made
  try {
    const res = await fetch(`${recordingUrlFor(recordingSid)}.json`, {
      method: "DELETE",
      headers: { Authorization: authHeader() },
    });
    if (res.ok || res.status === 404) return true;
    console.error("[voice] could not delete Twilio copy, status", res.status);
    return false;
  } catch (e) {
    console.error("[voice] deleteTwilioRecording failed:", e instanceof Error ? e.message : e);
    return false;
  }
}
