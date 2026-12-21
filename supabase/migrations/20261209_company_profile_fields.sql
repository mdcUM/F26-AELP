-- Facts shown on the public company profile and edited in Admin > Companies.
alter table public.companies
  add column if not exists industry text,
  add column if not exists headquarters text,
  add column if not exists key_concerns text,
  add column if not exists founded_year smallint
    check (founded_year between 1600 and 2100),
  add column if not exists antitrust_status text,
  add column if not exists updated_at timestamptz;

-- Existing companies start from the day they were added, not the day this ran.
update public.companies set updated_at = created_at where updated_at is null;

alter table public.companies
  alter column updated_at set default now(),
  alter column updated_at set not null;

-- Keep updated_at current on every edit. It feeds "Last update" on the profile.
create or replace function public.set_companies_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists companies_set_updated_at on public.companies;
create trigger companies_set_updated_at
  before update on public.companies
  for each row execute function public.set_companies_updated_at();

-- Make the API see the new columns right away.
notify pgrst, 'reload schema';
