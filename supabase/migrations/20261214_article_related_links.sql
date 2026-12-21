-- Other articles and documents an entry cites besides source_link, in the order they're shown:
-- [{ "title": "Reuters", "url": "https://..." }, ...]
alter table public.articles
  add column if not exists related_links jsonb not null default '[]'::jsonb;

alter table public.articles drop constraint if exists articles_related_links_is_list;
alter table public.articles add constraint articles_related_links_is_list
  check (jsonb_typeof(related_links) = 'array');

notify pgrst, 'reload schema';
