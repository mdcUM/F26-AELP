-- Apply after 20261211_site_settings.sql. The existing service-role-only
-- site_settings row owns the dropdowns. NULL uses the original form.
begin;

alter table public.site_settings
  add column if not exists submission_form jsonb
  check (jsonb_typeof(submission_form) = 'object');

-- Keep the original four answers in their columns. New categories snapshot
-- [{id, label, value}] so editing the form never changes an earlier report.
alter table public.submissions
  add column if not exists category_answers jsonb
  check (jsonb_typeof(category_answers) = 'array');

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- Each update must invalidate previous readers, including updates from other
-- database clients and repeated or backwards system clock ticks.
create or replace function public.advance_site_settings_version()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := greatest(pg_catalog.clock_timestamp(), old.updated_at + interval '1 microsecond');
  return new;
end;
$$;

revoke all on function public.advance_site_settings_version() from public, anon, authenticated;
grant execute on function public.advance_site_settings_version() to service_role;

create or replace trigger advance_site_settings_version
before update on public.site_settings
for each row execute function public.advance_site_settings_version();

-- The server validates the payload against a single settings version. Lock that
-- version through the insert. Concurrent submissions can share the lock, but
-- an intervening settings update must finish first or wait for this transaction.
create or replace function public.insert_submission_if_current(
  expected_version timestamptz,
  submission jsonb
) returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
begin
  perform 1 from public.site_settings
    where id = 1 and updated_at = expected_version
    for share;
  if not found then
    return false;
  end if;

  -- Use the table's own types and an explicit column list. Keep database
  -- defaults for IDs and timestamps, and never accept moderation fields.
  insert into public.submissions (
    proposed_type, title, content, submitter_info, industry, state, timeframe,
    reporter_role, category_answers, follow_up_ok, status
  )
  select 'company', r.title, r.content, r.submitter_info, r.industry, r.state,
         r.timeframe, r.reporter_role, r.category_answers, r.follow_up_ok, 'new'
    from pg_catalog.jsonb_populate_record(null::public.submissions, submission) as r;
  return true;
end;
$$;

revoke all on function public.insert_submission_if_current(timestamptz, jsonb)
  from public, anon, authenticated;
grant execute on function public.insert_submission_if_current(timestamptz, jsonb)
  to service_role;

notify pgrst, 'reload schema';
commit;
