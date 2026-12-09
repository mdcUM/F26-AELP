-- Adds the "To Do" bin to the review queue: reports that still need an entry written.
alter type public.submission_status add value if not exists 'to-do' after 'new';
