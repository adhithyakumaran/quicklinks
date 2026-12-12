create table if not exists public.abuse_reports(
 id uuid primary key default gen_random_uuid(),
 file_id uuid not null references public.files(id) on delete cascade,
 reason text not null check(reason in ('malware','phishing','copyright','abuse','other')),
 details text not null default '',
 created_at timestamptz not null default now(),
 status text not null default 'open' check(status in ('open','reviewing','resolved'))
);
create index if not exists abuse_reports_status_idx on public.abuse_reports(status,created_at desc);
alter table public.abuse_reports enable row level security;
-- Service-role-only reporting and moderation endpoints; no client read or write policies.
