-- AELP publications and ways to act are now lists of links, in the order they should be shown:
-- [{ "title": "See what we wrote", "url": "https://..." }, ...]
-- These replace the text columns aelp_publications and ways_to_act, which are left in place.
alter table public.companies
  add column if not exists publication_links jsonb not null default '[]'::jsonb,
  add column if not exists action_links jsonb not null default '[]'::jsonb;

alter table public.companies drop constraint if exists companies_links_are_lists;
alter table public.companies add constraint companies_links_are_lists
  check (jsonb_typeof(publication_links) = 'array' and jsonb_typeof(action_links) = 'array');

notify pgrst, 'reload schema';
