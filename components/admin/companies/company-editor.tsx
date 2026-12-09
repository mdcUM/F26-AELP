"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { CompanyEntries } from "@/components/admin/companies/company-entries";
import { CompanyIssues } from "@/components/admin/companies/company-issues";
import { CompanySection } from "@/components/admin/companies/company-section";
import { ProfileStatus } from "@/components/admin/companies/profile-status";
import { deleteCompany, saveCompany, saveIssueNotes } from "@/app/admin/companies/actions";
import { LinkListEditor } from "@/components/admin/companies/link-list-editor";
import { cleanLinks, type CompanyLink, type LinkDraft } from "@/lib/companies/links";
import { missingFields, PROFILE_FIELD_LABELS } from "@/lib/companies/profile-fields";
import type { CompanyProfile } from "@/lib/companies/profile";
import {
  EMPTY_COMPANY,
  type CompanyErrors,
  type CompanyInput,
} from "@/lib/companies/validation";

const FORM_ID = "company-form";
const FACTS: {
  key: "industry" | "headquarters" | "founded_year" | "key_concerns" | "antitrust_status"; label: string; placeholder: string; wide?: boolean }[] = [
  { key: "industry", label: "Industry", placeholder: "Consumer electronics" },
  { key: "headquarters", label: "Headquarters", placeholder: "Cupertino, California" },
  { key: "founded_year", label: "Founded", placeholder: "1976" },
  { key: "key_concerns", label: "Key concerns", placeholder: "App Store gatekeeping", wide: true },
  { key: "antitrust_status", label: "Antitrust status", placeholder: "DOJ lawsuit (2024)", wide: true },
];
const textareaClass =
  "border-input bg-transparent placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 min-h-32 w-full border px-3 py-2 text-sm outline-none focus-visible:ring-3";

type Draft = Omit<CompanyInput, "publication_links" | "action_links"> & {
  publication_links: LinkDraft[];
  action_links: LinkDraft[];
};

function toDraft(profile?: CompanyProfile): Draft {
  const keys = Object.keys(EMPTY_COMPANY) as (keyof CompanyInput)[];
  const values = Object.fromEntries(
    keys.map((key) => [key, (profile ?? EMPTY_COMPANY)[key]]),
  ) as CompanyInput;
  const withKeys = (links: CompanyLink[]) =>
    links.map((link, i) => ({ ...link, key: `saved-${i}` }));
  return {
    ...values,
    publication_links: withKeys(values.publication_links),
    action_links: withKeys(values.action_links),
  };
}

function tidy(draft: Draft): Draft {
  return {
    ...draft,
    publication_links: cleanLinks(draft.publication_links),
    action_links: cleanLinks(draft.action_links),
  };
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function CompanyEditor({
  profile,
  canDelete = false,
}: {
  profile?: CompanyProfile;
  canDelete?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [saved, setSaved] = useState(() => toDraft(profile));
  const [company, setCompany] = useState(saved);
  const [savedNotes, setSavedNotes] = useState<Record<number, string>>(() =>
    Object.fromEntries((profile?.issues ?? []).map((issue) => [issue.id, issue.note])),
  );
  const [notes, setNotes] = useState(savedNotes);
  const [errors, setErrors] = useState<CompanyErrors>({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const articleCount = profile?.entries.length ?? 0;

  // Link rows that are still empty aren't saved, so they don't count as changes.
  const tidied = tidy(company);
  const missing = missingFields(tidied);
  const changedNotes = Object.keys(notes)
    .map(Number)
    .filter((tagId) => notes[tagId] !== savedNotes[tagId]);
  const dirty =
    changedNotes.length > 0 ||
    JSON.stringify(tidied) !== JSON.stringify(saved);
  const title = company.name.trim() || (profile ? "Untitled company" : "New company");

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setCompany((prev) => ({ ...prev, [key]: value }));
  }

  async function handleDelete() {
    if (!profile) return;
    setDeleting(true);
    const result = await deleteCompany(profile.id);
    setDeleting(false);
    if (!result.ok) {
      toast.error(result.message ?? "Could not delete company.");
      return;
    }
    toast.success(`Deleted ${profile.name}`);
    router.push("/admin/companies");
    router.refresh();
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    const result = await saveCompany(profile?.id ?? null, tidied);
    if (!result.ok) {
      setSaving(false);
      if (result.sessionExpired) {
        router.push(`/auth/login?next=${encodeURIComponent(pathname)}`);
        return;
      }
      setErrors(result.errors ?? {});
      toast.error(result.message ?? "Some fields need fixing before this can be saved.");
      return;
    }
    setSaved(tidied);
    setCompany(tidied);

    if (profile && changedNotes.length > 0) {
      const notesResult = await saveIssueNotes(
        profile.id,
        changedNotes.map((tagId) => ({ tagId, note: notes[tagId] })),
      );
      if (!notesResult.ok) {
        setSaving(false);
        if (notesResult.sessionExpired) {
          router.push(`/auth/login?next=${encodeURIComponent(pathname)}`);
          return;
        }
        toast.error(`Details saved, but notes failed: ${notesResult.message}`);
        return;
      }
      setSavedNotes(notes);
    }
    setSaving(false);

    if (!profile) {
      toast.success("Company added");
      router.push(`/admin/companies/${result.id}`);
      return;
    }
    toast.success("Changes saved");
    router.refresh();
  }

  const nav = [
    { id: "details", label: "Details" },
    { id: "facts", label: "Company facts" },
    { id: "intro", label: "Intro" },
    { id: "publications", label: "AELP publications" },
    { id: "actions", label: "Ways to act" },
    { id: "issues", label: `Issues · ${profile?.issues.length ?? 0}` },
    { id: "entries", label: `Entries · ${profile?.entries.length ?? 0}` },
  ];

  return (
    <div className="flex flex-col gap-6">
      <nav className="text-sm text-muted-foreground">
        <Link href="/admin/companies" className="hover:text-foreground">
          Companies
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-foreground">{title}</span>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="min-w-0 truncate text-3xl font-semibold">{title}</h1>
        <div className="flex items-center gap-3">
          {profile && (
            <Link
              href={`/companies/${profile.id}`}
              target="_blank"
              className="inline-flex items-center gap-1 text-sm font-medium text-[#B92E36] hover:underline"
            >
              Live preview <ArrowUpRight className="size-4" />
            </Link>
          )}
          <Link href="/admin/companies" className={buttonVariants({ variant: "outline" })}>
            Cancel
          </Link>
          <Button
            type="submit"
            form={FORM_ID}
            disabled={saving || (profile && !dirty)}
            className="bg-[#B92E36] text-white hover:bg-[#A8262E]"
          >
            {saving ? "Saving..." : profile ? "Save changes" : "Add company"}
          </Button>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <form id={FORM_ID} onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
          <CompanySection id="details" title="Details" description="The basics used to identify this company.">
            <div className="grid gap-2">
              <label htmlFor="name" className="text-sm font-medium">
                Name <span className="text-destructive">*</span>
              </label>
              <Input
                id="name"
                value={company.name}
                onChange={(e) => update("name", e.target.value)}
                aria-invalid={Boolean(errors.name)}
                className="h-10"
              />
              {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
            </div>
          </CompanySection>

          <CompanySection
            id="facts"
            title="Company facts"
            description="Shown under the summary on the public profile. Anything left blank is hidden."
          >
            <div className="grid gap-5 sm:grid-cols-2">
              {FACTS.map(({ key, label, placeholder, wide }) => (
                <div key={key} className={`grid content-start gap-2 ${wide ? "sm:col-span-2" : ""}`}>
                  <label htmlFor={key} className="text-sm font-medium">
                    {label}
                  </label>
                  <Input
                    id={key}
                    value={company[key]}
                    placeholder={placeholder}
                    inputMode={key === "founded_year" ? "numeric" : undefined}
                    onChange={(e) => update(key, e.target.value)}
                    aria-invalid={Boolean(errors[key])}
                    className="h-10"
                  />
                  {errors[key] && <p className="text-sm text-destructive">{errors[key]}</p>}
                </div>
              ))}
            </div>
          </CompanySection>

          <CompanySection
            id="intro"
            title="Intro"
            description="A short introduction at the top of the public company profile."
          >
            <textarea
              aria-label="Intro"
              className={textareaClass}
              value={company.summary}
              onChange={(e) => update("summary", e.target.value)}
            />
          </CompanySection>

          <CompanySection
            id="publications"
            title="AELP publications"
            description="Links to reports, letters, and other AELP work about this company. Drag to set the order they're shown in."
          >
            <LinkListEditor
              id="publication-links"
              links={company.publication_links}
              onChange={(links) => update("publication_links", links)}
              showErrors={Boolean(errors.publication_links)}
              titlePlaceholder="See what we wrote"
            />
          </CompanySection>

          <CompanySection
            id="actions"
            title="Ways to act"
            description="Petitions, forms, and other things visitors can do. Drag to set the order they're shown in."
          >
            <LinkListEditor
              id="action-links"
              links={company.action_links}
              onChange={(links) => update("action_links", links)}
              showErrors={Boolean(errors.action_links)}
              titlePlaceholder="Sign the petition"
            />
          </CompanySection>

          <CompanyIssues
            name={saved.name}
            issues={profile?.issues ?? []}
            notes={notes}
            enabled={profile?.notesEnabled ?? false}
            isNew={!profile}
            onChange={(tagId, note) => setNotes((prev) => ({ ...prev, [tagId]: note }))}
          />

          <CompanyEntries
            companyId={profile?.id ?? null}
            name={saved.name}
            entries={profile?.entries ?? []}
          />
        </form>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <div className="border bg-card p-5 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-medium">Profile status</span>
              <ProfileStatus missing={missing} />
            </div>
            <p className="mt-3 text-muted-foreground">
              {missing.length === 0
                ? "Every section of the public profile is filled in."
                : `Still missing: ${missing.map((f) => PROFILE_FIELD_LABELS[f]).join(", ")}.`}
            </p>
            {(profile || dirty) && (
              <div className="mt-4 flex flex-col gap-1 border-t pt-4 text-muted-foreground">
                {profile && <span>Added {formatDate(profile.createdAt)}</span>}
                {dirty && <span className="text-amber-700">You have unsaved changes.</span>}
              </div>
            )}
          </div>

          <nav className="border bg-card p-5 text-sm">
            <p className="mb-3 font-medium">On this profile</p>
            <ul className="flex flex-col gap-2.5">
              {nav.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className="text-muted-foreground hover:text-foreground">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {profile && canDelete && (
            <ConfirmDelete
              label="Delete company"
              title={articleCount > 0 ? `${profile.name} can't be deleted yet` : `Delete ${profile.name}?`}
              description={
                articleCount > 0
                  ? `It has ${articleCount} article${articleCount === 1 ? "" : "s"}. Delete them or move them to another company first.`
                  : "Its profile and issue notes will be gone for good. This can't be undone."
              }
              confirmLabel="Delete company"
              canConfirm={articleCount === 0}
              disabled={deleting}
              onDelete={handleDelete}
              className="h-10 w-full"
            />
          )}
        </aside>
      </div>
    </div>
  );
}
