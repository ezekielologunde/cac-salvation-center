import { after } from "next/server";
import { alertStaff } from "@/lib/voice/alerts";
import { claimAlert, getCall, releaseAlert, upsertCall } from "@/lib/voice/calls";
import { classifyTranscript } from "@/lib/voice/classify";
import { voiceConfig } from "@/lib/voice/config";
import { deleteTwilioRecording } from "@/lib/voice/recordings";
import { readWebhook } from "@/lib/voice/webhook";

// Twilio transcribeCallback: the text of a voicemail arrived (usually a minute or so after it was left).
export async function POST(req: Request) {
  const hook = await readWebhook(req);
  if (!hook.ok) return hook.response;
  const { params } = hook;

  const callSid = params.CallSid ?? "";
  if (!callSid) return new Response("ok");

  const transcript = params.TranscriptionStatus === "completed" ? (params.TranscriptionText ?? "").slice(0, 8000) : "";
  await upsertCall({ call_sid: callSid, transcript: transcript || null });

  after(async () => {
    // Transcription is finished, so Twilio's audio copy can go — but only once our private copy
    // is confirmed saved. If it isn't yet, the daily maintenance sweep removes it later.
    const row = await getCall(callSid);
    if (row?.recording_path && row.recording_sid) await deleteTwilioRecording(row.recording_sid);

    const result = await classifyTranscript(transcript);
    if (!result) return;
    await upsertCall({
      call_sid: callSid,
      category: result.category,
      summary: result.summary,
      ...(result.urgent ? { flagged_urgent: true } : {}),
    });
    // The voicemail alert already went out; this only adds a follow-up if the AI sees urgency.
    // The AI summary is derived from caller speech, so it goes in the email only, never in an SMS.
    if (result.urgent && (await claimAlert(callSid, "urgent_alerted_at"))) {
      const delivered = await alertStaff("Voicemail looks URGENT", [result.summary || "Please listen as soon as you can."], {
        smsLines: ["Please listen as soon as you can."],
        extraSms: [voiceConfig().leaderNumber],
      });
      if (!delivered) await releaseAlert(callSid, "urgent_alerted_at");
    }
  });

  return new Response("ok");
}
