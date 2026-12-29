import "server-only";
import { alertStaff } from "./alerts";
import { voiceConfig } from "./config";
import { extensionFromChoice } from "./extensions";
import { claimAlert, getCall, recentVoicemailsFrom, releaseAlert, type CallKind } from "./calls";

const SMS_PER_CALLER_PER_HOUR = 5;

/**
 * Immediate "urgent call not answered" alert, claim-then-send. Used both when the leader didn't pick
 * up and when the call never reached the leader (no number configured, or the per-caller dial cap).
 * The caller may hang up without leaving a voicemail, so this never waits for one.
 */
export async function sendUrgentMissedAlert(callSid: string, from: string): Promise<void> {
  if (!(await claimAlert(callSid, "urgent_alerted_at"))) return;
  const delivered = await alertStaff("URGENT call not answered", [
    `Someone pressed 1 for urgent pastoral help from ${from || "an unknown number"} and the leader did not pick up.`,
    "Please call them back.",
  ], { extraSms: [voiceConfig().leaderNumber] });
  if (!delivered) await releaseAlert(callSid, "urgent_alerted_at");
}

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
  const row = await getCall(args.callSid);
  const from = args.from || row?.from_number || "";
  // A voicemail for an extension also texts its owner, on top of the usual staff alert.
  // Spiritual matters (prayer, urgent) also text the church leader.
  const { extensions, leaderNumber } = voiceConfig();
  const ext = extensionFromChoice(row?.menu_choice, extensions);
  const pastoral = args.kind === "prayer" || args.kind === "urgent";
  const noisy = from ? (await recentVoicemailsFrom(from)) > SMS_PER_CALLER_PER_HOUR : false;
  const delivered = await alertStaff(
    ext ? `${voicemailLabel(args.kind)} for ${ext.name} (ext. ${ext.code})` : voicemailLabel(args.kind),
    [`From ${from || "an unknown number"}, ${args.durationSeconds} seconds.`],
    { sms: !noisy || args.kind === "urgent", extraSms: [ext?.number ?? "", pastoral ? leaderNumber : ""] },
  );
  if (!delivered) await releaseAlert(args.callSid, "alerted_at");
}
