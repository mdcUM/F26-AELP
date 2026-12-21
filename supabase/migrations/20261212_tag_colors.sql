-- The color picked for each tag, as a hex code. Tags without one get a default from the site's palette.
alter table public.tags add column if not exists color text;

alter table public.tags drop constraint if exists tags_color_is_hex;
alter table public.tags add constraint tags_color_is_hex check (color ~ '^#[0-9a-f]{6}$');

notify pgrst, 'reload schema';
