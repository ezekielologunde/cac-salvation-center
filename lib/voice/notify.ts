import "server-only";
import { alertStaff } from "./alerts";
import { claimAlert, getCall, recentCallsFrom, releaseAlert, type CallKind } from "./calls";

const SMS_PER_CALLER_PER_HOUR = 5;

export function voicemailLabel(kind: CallKind | string | null): string {
  return kind === "urgent" ? "URGENT voicemail" : kind === "prayer" ? "New prayer request voicemail" : "New voicemail";
}

/**
 * Claim-then-send for the voicemail alert. If nothing was delivered the claim is released so the
 * daily sweep can try again; staff are never left believing an alert went out. One caller flooding
 * the line can't flood the alert phones: past the per-hour cap the alert is email-only.
 *
 * Twilio's recording callback does not include the caller's number, so when `from` is empty it is
 * read from the call row logged at the start of the call.
 */
export async function sendVoicemailAlert(args: {
  callSid: string;
  from?: string;
  kind: CallKind | string | null;
  durationSeconds: number;
}): Promise<void> {
  if (!(await claimAlert(args.callSid, "alerted_at"))) return;
  const from = args.from || (await getCall(args.callSid))?.from_number || "";
  const noisy = from
    ? (await recentCallsFrom(from, "message")) + (await recentCallsFrom(from, "prayer")) > SMS_PER_CALLER_PER_HOUR
    : false;
  const delivered = await alertStaff(
    voicemailLabel(args.kind),
    [`From ${from || "an unknown number"}, ${args.durationSeconds} seconds.`],
    { sms: !noisy || args.kind === "urgent" },
  );
  if (!delivered) await releaseAlert(args.callSid, "alerted_at");
}
