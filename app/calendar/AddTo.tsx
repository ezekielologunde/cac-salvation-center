import { googleCalUrl, icsDataUri, type ChurchEvent } from "@/lib/events";

export function AddTo({ ev, className }: { ev: ChurchEvent; className: string }) {
  if (ev.datesTbc) return null;
  return (
    <details className={className}>
      <summary aria-label={`Add ${ev.title} to my calendar`}>Add to my calendar</summary>
      <div><a href={googleCalUrl(ev)} target="_blank" rel="noopener noreferrer">Google</a><a href={icsDataUri(ev)} download={`${ev.id}.ics`}>Apple or Outlook</a></div>
    </details>
  );
}
