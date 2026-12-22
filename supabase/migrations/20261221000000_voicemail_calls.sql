-- Phone line: call log + voicemail metadata, and a private bucket for recordings.
-- NOT yet applied to the hosted project — review, then apply with the Supabase CLI or MCP.

create table public.calls (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  call_sid          text not null,
  from_number       text not null default '',
  to_number         text not null default '',
  forwarded_from    text,
  menu_choice       text,                              -- urgent | info | prayer | message
  outcome           text not null default 'started',   -- started | info | urgent_connected | urgent_unanswered | voicemail
  kind              text,                              -- message | prayer | urgent (voicemail type)
  recording_sid     text,
  recording_path    text,                              -- object path inside the private 'voicemails' bucket
  duration_seconds  integer,
  transcript        text,
  category          text,                              -- AI tag: prayer | pastoral | question | visitor | giving | other
  summary           text,
  flagged_urgent    boolean not null default false,
  alerted_at        timestamptz,                       -- set once, atomically, when staff are alerted about the voicemail
  urgent_alerted_at timestamptz,                       -- same, for the "urgent call not answered" alert
  leader_accepted_at timestamptz,                      -- set when the leader pressed 1 to accept an urgent call
  handled           boolean not null default false
);

create unique index calls_call_sid_key on public.calls (call_sid);
create index calls_created_at_idx on public.calls (created_at desc);

-- Personal data (caller numbers, transcripts, recordings): RLS on, NO policies.
-- Only the server (service role) can read or write; the anon and authenticated roles cannot.
alter table public.calls enable row level security;

-- Private bucket for voicemail audio; no storage policies, so only the service role can touch it.
insert into storage.buckets (id, name, public)
values ('voicemails', 'voicemails', false)
on conflict (id) do nothing;
