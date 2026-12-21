-- The public report form, set from Admin > Questionnaire. Empty means the default form in
-- lib/questionnaire/defaults.ts.
alter table public.site_settings
  add column if not exists questionnaire jsonb;

-- Answers to questions AELP added, with the wording the person saw:
-- [{ "question": "How much did it cost you?", "answer": "$300" }, ...]
alter table public.submissions
  add column if not exists answers jsonb not null default '[]'::jsonb;

alter table public.submissions drop constraint if exists submissions_answers_is_list;
alter table public.submissions add constraint submissions_answers_is_list
  check (jsonb_typeof(answers) = 'array');

notify pgrst, 'reload schema';
