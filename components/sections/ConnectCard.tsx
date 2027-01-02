"use client";
import { useState } from "react";
import { submitLead, isValidEmail } from "@/lib/forms";
import styles from "./ConnectCard.module.css";

const VISIT_TYPES = [
  { value: "First-time visitor", label: "First visit" },
  { value: "Returning visitor", label: "Returning" },
  { value: "New member", label: "I want to join" },
];
const GROUPS = ["Sisters Fellowship", "Brothers Fellowship", "Youth Fellowship", "Choir / Worship Team", "Ushers", "Prayer Team", "Evangelism Team"];
const COUNTRIES = ["United States", "Nigeria", "United Kingdom", "Canada", "Ghana", "Jamaica", "Trinidad & Tobago", "Other"];
const BLANK = { first: "", last: "", email: "", phone: "", address: "", city: "", state: "", zip: "", country: "United States", visitType: "" };
type Key = keyof typeof BLANK;

/** Sends the same details as before; the address and groups are folded away because they are optional. */
export function ConnectCard({ dark = false }: { dark?: boolean }) {
  const [form, setForm] = useState(BLANK);
  const [groups, setGroups] = useState<string[]>([]);
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const tone = dark ? styles.dark : "";

  const set = (k: Key) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((p) => ({ ...p, [k]: e.target.value }));
    setErrors((p) => ({ ...p, [k]: undefined }));
  };

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const next: Partial<Record<Key, string>> = {};
    if (!form.first.trim()) next.first = "Please enter your first name.";
    if (!form.email.trim()) next.email = "Please enter your email.";
    else if (!isValidEmail(form.email)) next.email = "Please enter a valid email.";
    setErrors(next);
    const bad = (["first", "email"] as const).find((k) => next[k]);
    if (bad) { document.getElementById(`cc-${bad}`)?.focus(); return; }
    setState("sending");
    try {
      await submitLead({
        "First Name": form.first, "Last Name": form.last, "Email": form.email, "Phone": form.phone,
        "Visit Type": form.visitType, "Address": form.address, "City/Town": form.city,
        "State/Province": form.state, "Zip/Post Code": form.zip, "Country": form.country,
        "Groups": groups.join(", "),
      }, "Connect Card");
      setState("sent");
    } catch { setState("failed"); }
  }

  const field = (k: Key, label: string, autoComplete: string, type = "text", optional = false) => (
    <div>
      <label htmlFor={`cc-${k}`}>{label}{optional && <span> (optional)</span>}</label>
      <input id={`cc-${k}`} type={type} autoComplete={autoComplete} value={form[k]} onChange={set(k)}
        aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `cc-${k}-error` : undefined} />
      {errors[k] && <span id={`cc-${k}-error`} role="alert" className={styles.error}>{errors[k]}</span>}
    </div>
  );

  if (state === "sent") return (
    <div className={`${styles.done} ${tone}`} role="status">
      <h3>Welcome to the family!</h3>
      <p>We&rsquo;ll be in touch soon. See you Sunday.</p>
    </div>
  );

  return (
    <form onSubmit={send} noValidate className={`${styles.form} ${tone}`}>
      <fieldset>
        <legend>What brings you here?</legend>
        <div className={styles.pills}>
          {VISIT_TYPES.map((t) => (
            <button key={t.value} type="button" className={styles.pill} aria-pressed={form.visitType === t.value}
              onClick={() => setForm((p) => ({ ...p, visitType: t.value }))}>{t.label}</button>
          ))}
        </div>
      </fieldset>
      <div className={styles.two}>
        {field("first", "First name", "given-name")}
        {field("last", "Last name", "family-name", "text", true)}
        {field("email", "Email", "email", "email")}
        {field("phone", "Phone", "tel", "tel", true)}
      </div>
      <details className={styles.more}>
        <summary>Add your address or a group</summary>
        <div className={styles.moreBody}>
          {field("address", "Address", "street-address")}
          <div className={styles.three}>
            {field("city", "City", "address-level2")}
            {field("state", "State", "address-level1")}
            {field("zip", "Zip code", "postal-code")}
          </div>
          <div>
            <label htmlFor="cc-country">Country</label>
            <select id="cc-country" autoComplete="country-name" value={form.country} onChange={set("country")}>
              {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <fieldset>
            <legend>Groups you would like to know about</legend>
            <div className={styles.pills}>
              {GROUPS.map((g) => (
                <button key={g} type="button" className={styles.pill} aria-pressed={groups.includes(g)}
                  onClick={() => setGroups((p) => p.includes(g) ? p.filter((x) => x !== g) : [...p, g])}>{g}</button>
              ))}
            </div>
          </fieldset>
        </div>
      </details>
      {state === "failed" && <p role="alert" className={styles.error}>Something went wrong. Please try again, or call us at 443-272-6794.</p>}
      <button type="submit" disabled={state === "sending"} className={`${styles.send} press`}>{state === "sending" ? "Sending…" : "Send my card"}</button>
      <p className={styles.note}>We only use your details to welcome you.</p>
    </form>
  );
}
