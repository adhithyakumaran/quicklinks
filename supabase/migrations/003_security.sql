-- Service role operations are authoritative; protect all metadata and analytics tables.
-- DML privileges default to none for anonymous/authenticated users.
revoke insert,update,delete on public.files from anon,authenticated;
revoke insert,update,delete on public.file_events from anon,authenticated;
revoke all on public.abuse_reports from anon,authenticated;
-- The admin role retains access; owners' file and event reads require explicit SELECT policies.
