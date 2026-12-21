import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { beforeEach, test } from "node:test";
import { db, reset } from "./submission-fixture.mjs";
import { readAccess, routePermission } from "../lib/admin/permissions.ts";
import {
  DEFAULT_OPTIONS, MAX_CATEGORIES, MAX_OPTIONS, MAX_LABEL, parseSubmissionOptions, readCategoryAnswers,
} from "../lib/submission-options.ts";

const stubs = new Set(["react", "next/cache", "next/server", "@/lib/supabase/admin", "@/lib/supabase/server"]);
registerHooks({
  resolve(name, context, next) {
    if (stubs.has(name)) return next(new URL("./submission-fixture.mjs", import.meta.url).href, context);
    if (name.startsWith("@/")) return next(new URL(`../${name.slice(2)}.ts`, import.meta.url).href, context);
    return next(name, context);
  },
});
const { saveSettings, saveSubmissionForm } = await import("../app/admin/settings/actions.ts");
const { getSubmissionSettings } = await import("../lib/settings/queries.ts");
const { getSourceReport } = await import("../lib/review/report.ts");
const { submitSubmission } = await import("../app/submit/actions.ts");

const report = {
  company: " Example ", description: " A report ", industry: "Housing",
  state: "Vermont", reporterRole: "Consumer / customer", timeframe: "Within the last year",
  website: "", email: "test@example.com", followUpOk: true,
};
const category = { id: "00000000-0000-4000-8000-000000000001", label: "Region", options: ["East", "West"] };
const save = (changes, hidden = []) =>
  saveSubmissionForm({ ...DEFAULT_OPTIONS, ...changes }, hidden, db.settings.updated_at);

beforeEach(reset);

test("the editor uses Settings access and rejects unauthorized writes", async () => {
  const required = routePermission("/admin/settings/submission-form");
  assert.equal(required, "settings.view");
  assert.equal(readAccess({}).permissions.includes(required), false);
  assert.equal(readAccess({ permissions: ["settings.manage"] }).permissions.includes(required), true);
  db.user = null;
  assert.equal((await save({})).sessionExpired, true);
  for (const permissions of [[], ["settings.view"], ["review.manage"]]) {
    db.user = { app_metadata: { permissions } };
    assert.equal((await save({})).ok, false);
  }
  assert.equal(db.settings.submission_form, null);
  assert.deepEqual(db.revalidated, []);
  db.user = { app_metadata: { permissions: ["settings.manage"] } };
  assert.equal((await save({})).ok, true);
});

test("original defaults work before migration, including existing visibility settings", async () => {
  delete db.settings.submission_form;
  db.settings.hidden = ["form.state"];
  const settings = await getSubmissionSettings();
  assert.deepEqual(settings.options, DEFAULT_OPTIONS);
  assert.match(settings.notice, /20261215_submission_form/);
  assert.equal((await save({})).ok, false);
  assert.equal((await submitSubmission(report)).ok, true);
  assert.deepEqual(db.submissions[0], {
    title: "Example", content: "A report", proposed_type: "company", status: "new",
    industry: "Housing", state: null, reporter_role: report.reporterRole,
    timeframe: report.timeframe, submitter_info: report.email, follow_up_ok: true,
  });
});

test("add, edit and remove Industry options without changing historical reports", async () => {
  assert.equal((await submitSubmission(report)).ok, true);
  assert.equal((await save({ industry: ["Housing", " Energy "] })).ok, true);
  assert.deepEqual((await getSubmissionSettings()).options.industry, ["Housing", "Energy"]);
  assert.ok(db.revalidated.includes("/submit"));
  assert.equal((await submitSubmission({ ...report, industry: "Energy" })).ok, true);
  assert.equal((await save({ industry: ["Housing", "Utilities"] })).ok, true);
  assert.equal((await submitSubmission({ ...report, industry: "Energy" })).ok, false);
  assert.equal((await save({ industry: ["Utilities"] })).ok, true);
  for (const industry of ["Housing", "utilities", "", undefined, 123, ["Utilities"]]) {
    assert.equal((await submitSubmission({ ...report, industry })).ok, false);
  }
  assert.equal((await submitSubmission({ ...report, industry: "Utilities" })).ok, true);
  assert.deepEqual(db.submissions.map((row) => row.industry), ["Housing", "Energy", "Utilities"]);
});

test("each other built-in uses its current list and original database column", async () => {
  const next = { state: "Elsewhere", timeframe: "Yesterday", reporterRole: "Worker" };
  const choices = Object.fromEntries(Object.entries(next).map(([key, value]) => [key, [value]]));
  assert.equal((await save(choices)).ok, true);
  for (const key of Object.keys(next)) {
    assert.equal((await submitSubmission({ ...report, ...next, [key]: report[key] })).ok, false);
  }
  assert.equal((await submitSubmission({ ...report, ...next })).ok, true);
  assert.equal(db.submissions[0].state, "Elsewhere");
  assert.equal(db.submissions[0].timeframe, "Yesterday");
  assert.equal(db.submissions[0].reporter_role, "Worker");
});

test("bad editor input cannot replace the form", async () => {
  for (const industry of [[], [""], ["  "], [12], ["A", " a "], ["A\nB"], ["a".repeat(MAX_LABEL + 1)],
    Array.from({ length: MAX_OPTIONS + 1 }, (_, i) => String(i)), null, "Housing"]) {
    assert.equal((await save({ industry })).ok, false);
  }
  for (const categories of [
    [null], [{ ...category, id: "industry" }], [{ ...category, label: " Industry " }],
    [{ ...category, label: " " }], [{ ...category, options: [] }],
    [category, { ...category, label: "Another" }],
    [category, { ...category, id: crypto.randomUUID(), label: " region " }],
    Array.from({ length: MAX_CATEGORIES + 1 }, (_, i) => ({ ...category, id: crypto.randomUUID(), label: String(i) })),
  ]) {
    assert.equal((await save({ categories })).ok, false);
  }
  assert.equal(parseSubmissionOptions(null).ok, false);
  assert.equal((await save({}, ["contact"])).ok, false);
  assert.equal(db.settings.submission_form, null);
});

test("custom answers require current IDs, labels and options and survive renames and removal", async () => {
  const answer = { id: category.id, label: category.label, value: "West" };
  assert.equal((await save({ categories: [category] })).ok, true);
  for (const categoryAnswers of [undefined, {}, [], [null], [answer, answer], [{ ...answer, id: "unknown" }],
    [{ ...answer, label: "Fake" }], [{ ...answer, value: "Other" }]]) {
    assert.equal((await submitSubmission({ ...report, categoryAnswers })).ok, false);
  }
  const payload = { ...report, categoryAnswers: [answer] };
  assert.equal((await submitSubmission(payload)).ok, true);
  assert.equal((await save({ categories: [{ ...category, label: "Location" }] })).ok, true);
  assert.equal((await submitSubmission(payload)).ok, false);
  assert.equal((await save({ categories: [] })).ok, true);
  assert.equal((await submitSubmission(payload)).ok, false);
  assert.equal((await submitSubmission(report)).ok, true);
  assert.equal(db.submissions.length, 2);
  assert.deepEqual(readCategoryAnswers(db.submissions[0].category_answers), [answer]);
  assert.deepEqual(readCategoryAnswers(db.submissions[1].category_answers), []);
});

test("hidden questions, contact privacy, unrelated filters and stale settings saves", async () => {
  db.settings.hidden = ["form.contact", "articles.company", "companies.date"];
  const stale = db.settings.updated_at;
  assert.equal((await save({ industry: ["Other"] }, ["industry"])).ok, true);
  assert.deepEqual(db.settings.hidden, ["form.industry", "form.contact", "articles.company", "companies.date"]);
  assert.equal((await submitSubmission(report)).ok, true);
  assert.equal(db.submissions[0].industry, null);
  assert.equal(db.submissions[0].submitter_info, null);
  assert.equal(db.submissions[0].follow_up_ok, false);
  assert.equal((await saveSettings([], stale)).ok, false);
  assert.equal((await saveSubmissionForm(DEFAULT_OPTIONS, [], stale)).ok, false);
  assert.equal((await saveSettings([], db.settings.updated_at)).ok, true);
  assert.deepEqual(db.settings.submission_form.industry, ["Other"]);
  assert.equal((await submitSubmission(report)).ok, false);
});

test("honeypot, missing core answers and failed or malformed configuration reads", async () => {
  assert.equal((await submitSubmission({ ...report, website: "spam" })).ok, true);
  for (const invalid of [null, { ...report, company: " " }, { ...report, description: 8 }]) {
    assert.equal((await submitSubmission(invalid)).ok, false);
  }
  db.settings.submission_form = { industry: [] };
  assert.equal((await submitSubmission(report)).ok, false);
  db.error = { message: "Read failed" };
  assert.equal((await submitSubmission(report)).ok, false);
  assert.equal(db.submissions.length, 0);
});

test("Create entry shows historical answers only in its private source panel", async () => {
  const answer = { id: category.id, label: category.label, value: "East" };
  await save({ categories: [category] });
  await submitSubmission({ ...report, categoryAnswers: [answer] });
  db.submissions[0].id = 4;
  await save({ categories: [] });

  db.user = { app_metadata: { permissions: ["entries.create"] } };
  assert.equal(await getSourceReport("4"), null);
  assert.equal(db.reportQueries.length, 0);
  db.user.app_metadata.permissions.push("review.view");
  const source = await getSourceReport("4");
  assert.deepEqual(source.categoryAnswers, [answer]);
  assert.equal(source.content, "A report"); // The draft summary comes only from content.
  assert.match(source.details, /Housing/);
  assert.ok(!JSON.stringify(source).includes(report.email));
  assert.ok(!db.reportQueries[0].includes("submitter_info"));

  delete db.settings.submission_form;
  const legacy = await getSourceReport("4");
  assert.deepEqual(legacy.categoryAnswers, []);
  assert.equal(legacy.details, source.details);
});

test("a repeated or backwards clock cannot let stale editors overwrite a newer save", async (t) => {
  const original = db.settings.updated_at;
  t.mock.method(Date, "now", () => Date.parse(original));
  const first = await save({ industry: ["Energy"] });
  const second = await saveSettings(["form.contact"], first.updatedAt);
  assert.ok(first.ok && second.ok);
  assert.ok(Date.parse(second.updatedAt) > Date.parse(first.updatedAt));
  assert.equal((await saveSubmissionForm(DEFAULT_OPTIONS, [], first.updatedAt)).ok, false);
  assert.equal((await saveSettings([], first.updatedAt)).ok, false);
  assert.deepEqual(db.settings.hidden, ["form.contact"]);
  assert.deepEqual(db.settings.submission_form.industry, ["Energy"]);
});

test("changing required questions between validation and insert rejects the stale report", async () => {
  db.beforeInsert = async () => {
    assert.equal((await save({ categories: [category] }, ["industry"])).ok, true);
  };
  const result = await submitSubmission(report);
  assert.equal(result.ok, false);
  assert.match(result.error, /refresh/);
  assert.equal(db.submissions.length, 0);
});

test("schema-cache and RPC failures cannot bypass required choices or contact privacy", async (t) => {
  db.settings.hidden = ["form.contact"];
  db.settings.submission_form = { ...DEFAULT_OPTIONS, industry: ["Other"], categories: [category] };
  for (const code of ["PGRST205", "PGRST204", "42P01", "42703"]) {
    db.error = { code, message: "Settings unavailable" };
    assert.equal((await getSubmissionSettings()).options, null);
    assert.equal((await submitSubmission(report)).ok, false);
  }
  db.error = null;
  db.rpcError = { code: "PGRST202", message: "RPC missing" };
  t.mock.method(console, "error", () => {});
  assert.equal((await submitSubmission({
    ...report, industry: "Other",
    categoryAnswers: [{ id: category.id, label: category.label, value: "East" }],
  })).ok, false);
  assert.equal(db.submissions.length, 0);
});

test("only a settings manager can initialize a missing row and concurrent initialization is safe", async () => {
  db.settings = null;
  const empty = await getSubmissionSettings();
  assert.equal(empty.notice, null);
  assert.equal(empty.updatedAt, null);
  assert.equal((await submitSubmission(report)).ok, false);
  db.user = { app_metadata: { permissions: ["settings.view"] } };
  assert.equal((await saveSubmissionForm(DEFAULT_OPTIONS, [], null)).ok, false);
  assert.equal(db.settings, null);
  db.user = { app_metadata: { role: "owner" } };
  const results = await Promise.all([
    saveSubmissionForm(DEFAULT_OPTIONS, ["state"], null),
    saveSubmissionForm(DEFAULT_OPTIONS, [], null),
  ]);
  assert.equal(results.filter((result) => result.ok).length, 1);
  assert.deepEqual(db.settings.hidden, ["form.state"]);
  assert.equal((await submitSubmission(report)).ok, true);
});

test("category labels cannot impersonate consent, contact details or internal metadata", async () => {
  for (const label of ["OK to follow up", "  ok  TO follow up ", "AELP can follow up with me",
    "Contact", "Internal notes", "Status", "Email (optional)", "What they reported"]) {
    assert.equal((await save({ categories: [{ ...category, label }] })).ok, false);
  }
  assert.equal(db.settings.submission_form, null);
});

test("invisible labels and whitespace-only differences cannot create ambiguous dropdowns", async () => {
  for (const label of ["\u200B", " \u200D\uFE0F ", "OK to follow\u200B up"]) {
    assert.equal((await save({ categories: [{ ...category, label }] })).ok, false);
  }
  for (const options of [["\u200B"], ["Home care", "home  care"], ["Home care", "Home\u00A0care"],
    ["Housing", "Hous\u200Bing"]]) {
    assert.equal((await save({ industry: options })).ok, false);
    assert.equal((await save({ categories: [{ ...category, options }] })).ok, false);
  }
  assert.equal(db.settings.submission_form, null);
  const industry = ["Health care 👩\u200D⚕️", "Housing"];
  assert.equal((await save({ industry })).ok, true);
  assert.deepEqual(db.settings.submission_form.industry, industry);
});
