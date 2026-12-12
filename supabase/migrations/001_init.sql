-- QuickLinks schema. Run this once in Supabase SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.files (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 name text not null check (length(name) between 1 and 240),
 mime_type text not null, size_bytes bigint not null check (size_bytes > 0),
 object_key text not null unique, slug text not null unique,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 expires_at timestamptz,
 max_views integer check (max_views is null or max_views > 0),
 views integer not null default 0 check (views >= 0),
 downloads integer not null default 0 check (downloads >= 0),
 is_active boolean not null default true,
 allow_download boolean not null default true,
 password_hash text,
 status text not null default 'pending' check(status in ('pending','ready','quarantined')),
 constraint valid_slug check(slug ~ '^[a-z0-9][a-z0-9-]{2,63}$')
);
create index if not exists files_owner_idx on public.files(owner_id,created_at desc);
create index if not exists files_expiry_idx on public.files(expires_at);
alter table public.files enable row level security;
create policy "Owners can read own files" on public.files for select to authenticated using (auth.uid()=owner_id);
-- All writes are routed through validated API endpoints using the service role.
create table if not exists public.file_events (
 id bigint generated always as identity primary key,
 file_id uuid not null references public.files(id) on delete cascade,
 event_type text not null check(event_type in ('view','download')),
 occurred_at timestamptz not null default now()
);
create index if not exists file_events_file_idx on public.file_events(file_id,occurred_at desc);
alter table public.file_events enable row level security;
create policy "Owners can read own events" on public.file_events for select to authenticated
 using (exists(select 1 from public.files f where f.id=file_id and f.owner_id=auth.uid()));
-- SECURITY DEFINER functions are server-only: revoke client execution to avoid
-- bypassing password checks performed by the authenticated backend.
create or replace function public.record_file_access(p_file_id uuid,p_kind text)
returns boolean language plpgsql security definer set search_path=public as $$
declare claimed uuid;
begin
 if p_kind not in ('view','download') then return false; end if;
 if p_kind='view' then
  update public.files set views=views+1 where id=p_file_id and status='ready' and is_active=true
   and (expires_at is null or expires_at>now())
   and (max_views is null or views<max_views) returning id into claimed;
 else
  update public.files set downloads=downloads+1 where id=p_file_id and status='ready' and is_active=true and allow_download=true
   and (expires_at is null or expires_at>now()) returning id into claimed;
 end if;
 if claimed is null then return false; end if;
 insert into public.file_events(file_id,event_type) values(p_file_id,p_kind);
 return true;
end $$;
revoke all on function public.record_file_access(uuid,text) from public, anon, authenticated;
grant execute on function public.record_file_access(uuid,text) to service_role;
-- Reserve the quota atomically, rejecting simultaneous over-quota uploads.
create or replace function public.reserve_file_upload(
 p_owner uuid,p_name text,p_mime text,p_size bigint,p_key text,p_slug text
) returns uuid language plpgsql security definer set search_path=public as $$
declare result uuid; used bigint;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,0));
 select coalesce(sum(size_bytes),0) into used from public.files where owner_id=p_owner;
 if used+p_size>104857600 then raise exception 'Storage quota exceeded'; end if;
 insert into public.files(owner_id,name,mime_type,size_bytes,object_key,slug)
 values(p_owner,p_name,p_mime,p_size,p_key,p_slug) returning id into result;
 return result;
end $$;
revoke all on function public.reserve_file_upload(uuid,text,text,bigint,text,text) from public, anon, authenticated;
grant execute on function public.reserve_file_upload(uuid,text,text,bigint,text,text) to service_role;
-- Public file URLs are resolved by the backend only after link restrictions.
