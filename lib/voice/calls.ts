import "server-only";
import { createServiceClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

export type CallRow = Database["public"]["Tables"]["calls"]["Row"];
type CallUpdate = Database["public"]["Tables"]["calls"]["Update"];
type CallInsert = Database["public"]["Tables"]["calls"]["Insert"];

export const KINDS = ["message", "prayer", "urgent"] as const;
export type CallKind = (typeof KINDS)[number];

export function parseKind(v: string | null): CallKind {
  return (KINDS as readonly string[]).includes(v ?? "") ? (v as CallKind) : "message";
}

/*
 * Every helper here degrades instead of throwing — including when Supabase is unreachable or its
 * key is missing (createServiceClient throws synchronously then). A database problem must never
 * turn a live call into Twilio's "application error" message; the caller always gets TwiML.
 */
function logFail(what: string, e: unknown) {
  console.error(`[voice] ${what} failed:`, e instanceof Error ? e.message : e);
}

/** First sight of a call. Safe to call twice (Twilio retries): the second insert is ignored. */
export async function logCall(call: {
  call_sid: string;
  from_number: string;
  to_number: string;
  forwarded_from: string | null;
}): Promise<void> {
  try {
    const { error } = await createServiceClient()
      .from("calls")
      .upsert({ ...call, outcome: "started" }, { onConflict: "call_sid", ignoreDuplicates: true });
    if (error) logFail("logCall", error.message);
  } catch (e) {
    logFail("logCall", e);
  }
}

/** Creates or updates the row for a call. Used where the row MUST exist afterwards (voicemail). */
export async function upsertCall(call: CallInsert): Promise<boolean> {
  try {
    const { error } = await createServiceClient().from("calls").upsert(call, { onConflict: "call_sid" });
    if (error) logFail("upsertCall", error.message);
    return !error;
  } catch (e) {
    logFail("upsertCall", e);
    return false;
  }
}

/**
 * Records progress on an urgent call, creating the row if the first insert was lost to a database
 * blip. Without a row the alert claim matches nothing, so a missed urgent call would alert nobody.
 */
export function upsertUrgentCall(params: Record<string, string>, patch: CallUpdate = {}): Promise<boolean> {
  return upsertCall({
    ...patch,
    call_sid: params.CallSid ?? "",
    from_number: (params.From ?? "").slice(0, 40),
    to_number: (params.To ?? "").slice(0, 40),
    menu_choice: "urgent",
  });
}

/** Returns true only if a row was actually updated. */
export async function updateCall(callSid: string, patch: CallUpdate): Promise<boolean> {
  try {
    const { data, error } = await createServiceClient()
      .from("calls")
      .update(patch)
      .eq("call_sid", callSid)
      .select("id");
    if (error) logFail("updateCall", error.message);
    return !error && (data?.length ?? 0) > 0;
  } catch (e) {
    logFail("updateCall", e);
    return false;
  }
}

export async function getCall(callSid: string): Promise<CallRow | null> {
  try {
    const { data, error } = await createServiceClient().from("calls").select("*").eq("call_sid", callSid).maybeSingle();
    if (error) logFail("getCall", error.message);
    return (data as CallRow | null) ?? null;
  } catch (e) {
    logFail("getCall", e);
    return null;
  }
}

/**
 * Atomically claim the right to send an alert: returns true for exactly one
 * caller, so a Twilio retry can never double-notify staff. Fails towards
 * alerting: on a database error a duplicate text beats a silent miss.
 */
export async function claimAlert(callSid: string, column: "alerted_at" | "urgent_alerted_at"): Promise<boolean> {
  try {
    const now = new Date().toISOString();
    const { data, error } = await createServiceClient()
      .from("calls")
      .update(column === "alerted_at" ? { alerted_at: now } : { urgent_alerted_at: now })
      .eq("call_sid", callSid)
      .is(column, null)
      .select("id");
    if (error) {
      logFail("claimAlert", error.message);
      return true;
    }
    return (data?.length ?? 0) > 0;
  } catch (e) {
    logFail("claimAlert", e);
    return true;
  }
}

/** Undo a claim when every alert channel failed, so the daily sweep tries again. */
export async function releaseAlert(callSid: string, column: "alerted_at" | "urgent_alerted_at"): Promise<void> {
  try {
    const { error } = await createServiceClient()
      .from("calls")
      .update(column === "alerted_at" ? { alerted_at: null } : { urgent_alerted_at: null })
      .eq("call_sid", callSid);
    if (error) logFail("releaseAlert", error.message);
  } catch (e) {
    logFail("releaseAlert", e);
  }
}

/**
 * How many voicemails this number left in the last hour, whichever path they took (the default
 * no-keypress path never sets menu_choice, so this counts by outcome instead).
 */
export async function recentVoicemailsFrom(fromNumber: string): Promise<number> {
  if (!fromNumber) return 0;
  try {
    const since = new Date(Date.now() - 3_600_000).toISOString();
    const { count, error } = await createServiceClient()
      .from("calls")
      .select("id", { count: "exact", head: true })
      .eq("from_number", fromNumber)
      .eq("outcome", "voicemail")
      .gte("created_at", since);
    if (error) logFail("recentVoicemailsFrom", error.message);
    return count ?? 0;
  } catch (e) {
    logFail("recentVoicemailsFrom", e);
    return 0;
  }
}

/** How many calls from this number made the given menu choice in the last hour (abuse cooldown). */
export async function recentCallsFrom(fromNumber: string, menuChoice: string): Promise<number> {
  if (!fromNumber) return 0;
  try {
    const since = new Date(Date.now() - 3_600_000).toISOString();
    const { count, error } = await createServiceClient()
      .from("calls")
      .select("id", { count: "exact", head: true })
      .eq("from_number", fromNumber)
      .eq("menu_choice", menuChoice)
      .gte("created_at", since);
    if (error) logFail("recentCallsFrom", error.message);
    return count ?? 0;
  } catch (e) {
    logFail("recentCallsFrom", e);
    return 0;
  }
}
