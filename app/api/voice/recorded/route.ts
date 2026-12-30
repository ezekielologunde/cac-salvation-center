import { after } from "next/server";
import { parseKind, updateCall, upsertCall } from "@/lib/voice/calls";
import { sendVoicemailAlert } from "@/lib/voice/notify";
import { archiveRecording } from "@/lib/voice/recordings";
import { readWebhook } from "@/lib/voice/webhook";

// Twilio recordingStatusCallback: a voicemail / prayer request has been recorded.
export async function POST(req: Request) {
  const hook = await readWebhook(req);
  if (!hook.ok) return hook.response;
  const { params, query } = hook;

  const callSid = params.CallSid ?? "";
  if (params.RecordingStatus !== "completed" || !callSid) return new Response("ok");

  const kind = parseKind(query.get("kind"));
  const duration = Math.max(0, Math.min(3600, Number(params.RecordingDuration) || 0));
  const recordingSid = params.RecordingSid ?? "";
  const recordingUrl = params.RecordingUrl ?? "";
  // Twilio's recording callback normally carries no From/To; never overwrite the numbers already
  // logged at the start of the call with blanks.
  const from = (params.From ?? "").slice(0, 40);
  const to = (params.To ?? "").slice(0, 40);

  // Upsert, not update: the row must exist afterwards even if the earlier "incoming" write failed,
  // otherwise the alert claim below would match nothing and a voicemail could go unannounced.
  await upsertCall({
    call_sid: callSid,
    ...(from ? { from_number: from } : {}),
    ...(to ? { to_number: to } : {}),
    outcome: "voicemail",
    kind,
    recording_sid: recordingSid,
    duration_seconds: duration,
    // An urgent caller is flagged urgent immediately; the AI can only add to this, never remove it.
    ...(kind === "urgent" ? { flagged_urgent: true } : {}),
  });

  after(async () => {
    // 1) Alert first. Nothing below (copying audio, AI tagging) may delay or prevent it.
    await sendVoicemailAlert({ callSid, from, kind, durationSeconds: duration });
    // 2) Then copy the audio into the private bucket. Twilio's copy is NOT deleted here: Twilio is
    //    still transcribing it. It is removed in /transcribed, or by the daily maintenance sweep.
    const path = await archiveRecording(recordingUrl, recordingSid);
    if (path) await updateCall(callSid, { recording_path: path });
  });

  return new Response("ok");
}
