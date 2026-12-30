import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/require-admin";
import ActionButton from "@/components/admin/ActionButton";
import { VOICE_BUCKET, voiceConfig } from "@/lib/voice/config";
import { extensionFromChoice } from "@/lib/voice/extensions";
import type { CallRow } from "@/lib/voice/calls";
import { markCallHandled, markCallUnhandled } from "./actions";

const OUTCOME_LABEL: Record<string, string> = {
  started: "Hung up in menu",
  info: "Heard service info",
  urgent_connected: "Urgent — connected to leader",
  urgent_unanswered: "Urgent — NOT answered",
  ext_connected: "Extension — connected",
  ext_unanswered: "Extension — not answered",
  voicemail: "Voicemail",
};

function when(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/New_York",
  });
}

function CallCard({ call, audioUrl }: { call: CallRow; audioUrl: string | null }) {
  const urgent = call.flagged_urgent || call.outcome === "urgent_unanswered";
  const ext = extensionFromChoice(call.menu_choice, voiceConfig().extensions);
  const label = OUTCOME_LABEL[call.outcome] ?? call.outcome;
  const pill = (text: string, hot: boolean) => (
    <span style={{
      fontWeight: 600, fontSize: 11, marginLeft: 8, borderRadius: 999, padding: "2px 9px",
      color: hot ? "white" : "var(--red)", background: hot ? "var(--red)" : "rgba(214,40,40,.08)",
    }}>{text}</span>
  );

  return (
    <div style={{
      background: "white", borderRadius: 10, padding: "20px 24px", boxShadow: "0 1px 4px rgba(0,0,0,0.07)",
      borderLeft: urgent ? "4px solid var(--red)" : "4px solid transparent", opacity: call.handled ? 0.7 : 1,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, marginBottom: 10 }}>
        <div style={{ minWidth: 0 }}>
          <p style={{ fontWeight: 700, fontSize: 15, color: "var(--ink)", margin: "0 0 4px" }}>
            {call.from_number ? <a href={`tel:${call.from_number}`} style={{ color: "inherit", textDecoration: "none" }}>{call.from_number}</a> : "Unknown number"}
            {urgent && pill("URGENT", true)}
            {call.kind === "prayer" && pill("Prayer", false)}
            {ext && pill(`Ext. ${ext.code} ${ext.name}`, false)}
            {call.category && pill(call.category, false)}
          </p>
          <p style={{ fontSize: 12.5, color: "var(--ink-soft)", margin: 0 }}>
            {when(call.created_at)} · {label}
            {call.duration_seconds ? ` · ${call.duration_seconds}s` : ""}
            {call.forwarded_from ? ` · forwarded from ${call.forwarded_from}` : ""}
          </p>
        </div>
        <form action={(call.handled ? markCallUnhandled : markCallHandled).bind(null, call.id)}>
          <ActionButton style={{
            background: "transparent", color: "var(--ink-soft)", border: "1px solid rgba(27,19,14,0.15)",
            borderRadius: 6, padding: "5px 12px", fontSize: 12, fontWeight: 600, whiteSpace: "nowrap",
          }}>
            {call.handled ? "Mark unhandled" : "Mark handled"}
          </ActionButton>
        </form>
      </div>
      {call.summary && <p style={{ fontSize: 14, color: "var(--ink)", margin: "0 0 8px", lineHeight: 1.6 }}><strong>AI summary:</strong> {call.summary}</p>}
      {audioUrl && <audio controls preload="none" src={audioUrl} style={{ width: "100%", maxWidth: 420, marginBottom: 8 }} />}
      {call.outcome === "voicemail" && !audioUrl && (
        <p style={{ fontSize: 12.5, color: "var(--ink-soft)", margin: "0 0 8px" }}>Audio is still being saved or is unavailable.</p>
      )}
      {call.transcript && (
        <details>
          <summary style={{ fontSize: 13, color: "var(--ink-soft)", cursor: "pointer" }}>Transcript</summary>
          <p style={{ fontSize: 13.5, color: "rgba(0,0,0,0.75)", lineHeight: 1.7, margin: "8px 0 0", whiteSpace: "pre-wrap" }}>{call.transcript}</p>
        </details>
      )}
    </div>
  );
}

const OPEN_PER_PAGE = 300;

export default async function CallsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Math.min(1000, Math.trunc(Number((await searchParams).page)) || 1));
  const firstOpen = (page - 1) * OPEN_PER_PAGE;
  const { supabase } = await requireAdmin();
  // Open items are fetched on their own and paged, so a flood of junk calls can never put an unhandled
  // urgent call out of reach. Everything else is the latest 100.
  const [openResult, restResult] = await Promise.all([
    supabase
      .from("calls")
      .select("*", { count: "exact" })
      .eq("handled", false)
      .in("outcome", ["voicemail", "urgent_unanswered"])
      .order("created_at", { ascending: false })
      .range(firstOpen, firstOpen + OPEN_PER_PAGE - 1),
    supabase
      .from("calls")
      .select("*")
      .or("handled.eq.true,outcome.in.(started,info,urgent_connected,ext_connected,ext_unanswered)")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);
  const open = (openResult.data ?? []) as CallRow[];
  const openTotal = openResult.count ?? open.length;
  const rest = (restResult.data ?? []) as CallRow[];
  const calls = [...open, ...rest];

  // Short-lived signed links: recordings are private and never have a public URL.
  const paths = calls.map((c) => c.recording_path).filter((p): p is string => !!p);
  const urls = new Map<string, string>();
  if (paths.length) {
    const { data: signed } = await supabase.storage.from(VOICE_BUCKET).createSignedUrls(paths, 600);
    signed?.forEach((s) => { if (s.path && s.signedUrl) urls.set(s.path, s.signedUrl); });
  }

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--ink)", margin: "0 0 6px", display: "flex", alignItems: "center", gap: 12 }}>
          Calls &amp; Voicemail
          {openTotal > 0 && (
            <span style={{ background: "var(--red)", color: "white", borderRadius: 20, fontSize: 13, fontWeight: 700, padding: "3px 11px" }}>{openTotal}</span>
          )}
        </h1>
        <p style={{ fontSize: 14, color: "var(--ink-soft)", margin: 0 }}>
          Unanswered calls that reached the phone menu. Voicemails are deleted after 90 days.
        </p>
      </div>

      {(page > 1 || openTotal > firstOpen + open.length) && (
        <nav aria-label="Open calls pages" style={{ display: "flex", gap: 16, fontSize: 14, fontWeight: 600, marginBottom: 16 }}>
          {page > 1 && <Link href={`/admin/calls?page=${page - 1}`} style={{ color: "var(--red)" }}>Newer open calls</Link>}
          {openTotal > firstOpen + open.length && <Link href={`/admin/calls?page=${page + 1}`} style={{ color: "var(--red)" }}>Older open calls</Link>}
        </nav>
      )}

      {open.length === 0 ? (
        <div style={{ background: "white", borderRadius: 12, padding: "48px 32px", textAlign: "center", color: "var(--ink-soft)", boxShadow: "0 1px 4px rgba(0,0,0,0.07)", marginBottom: 40 }}>
          <p style={{ fontSize: 16, margin: 0 }}>{page > 1 ? "No open calls on this page." : "Nothing waiting for follow-up."}</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 48 }}>
          {open.map((c) => <CallCard key={c.id} call={c} audioUrl={c.recording_path ? urls.get(c.recording_path) ?? null : null} />)}
        </div>
      )}

      {rest.length > 0 && (
        <section>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: "var(--ink-soft)", margin: "0 0 14px" }}>Earlier and handled</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {rest.map((c) => <CallCard key={c.id} call={c} audioUrl={c.recording_path ? urls.get(c.recording_path) ?? null : null} />)}
          </div>
        </section>
      )}
    </div>
  );
}
