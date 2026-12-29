// Self-contained (no project imports) so scripts/check-voice.mjs can import it directly.

/** `number` is empty for a voicemail-only extension. */
export type Extension = { code: string; name: string; number: string };

// Never let a staff extension shadow a number people dial in a crisis.
const RESERVED = new Set(["911", "988"]);

/**
 * Parses VOICE_EXTENSIONS: comma-separated `code|name|mobile`, e.g.
 * `101|Pastor|+14105550101,102|Church Office|+14105550102,103|Choir|`.
 * Codes are exactly 3 digits. Unusable entries are skipped, and the first use of a code wins, so one
 * typo never takes the other extensions down.
 */
export function parseExtensions(raw: string | undefined): Extension[] {
  const out: Extension[] = [];
  for (const entry of (raw ?? "").split(",")) {
    const [code = "", name = "", number = ""] = entry.split("|").map((s) => s.trim());
    if (!/^\d{3}$/.test(code) || RESERVED.has(code) || !name) continue;
    if (out.some((e) => e.code === code)) continue;
    out.push({ code, name, number });
  }
  return out;
}

/** What `calls.menu_choice` holds for an extension call, e.g. "ext:101". */
export const extensionChoice = (code: string) => `ext:${code}`;

export function extensionFromChoice(choice: string | null | undefined, all: Extension[]): Extension | null {
  return all.find((e) => extensionChoice(e.code) === choice) ?? null;
}
