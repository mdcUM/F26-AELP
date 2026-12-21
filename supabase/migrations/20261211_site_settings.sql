-- Which questions and filters are hidden on the public site. Set from Admin > Settings.
-- One row for the whole site. Only the server reads or writes it, so no policies are needed.
create table if not exists public.site_settings (
  id smallint primary key default 1 check (id = 1),
  hidden text[] not null default '{}',
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;
grant select, insert, update on public.site_settings to service_role;

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

notify pgrst, 'reload schema';
