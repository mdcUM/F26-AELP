"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CompanyEntries } from "@/components/admin/companies/company-entries";
import { CompanyIssues } from "@/components/admin/companies/company-issues";
import { CompanySection } from "@/components/admin/companies/company-section";
import { ProfileStatus } from "@/components/admin/companies/profile-status";
import { saveCompany, saveIssueNotes } from "@/app/admin/companies/actions";
import { PROFILE_FIELD_LABELS, type ProfileField } from "@/lib/companies/queries";
import type { CompanyProfile } from "@/lib/companies/profile";
import {
  EMPTY_COMPANY,
  type CompanyErrors,
  type CompanyInput,
} from "@/lib/companies/validation";

const FORM_ID = "company-form";
const textareaClass =
  "border-input bg-transparent placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 min-h-32 w-full rounded-md border px-3 py-2 text-sm outline-none focus-visible:ring-3";

function toInput(profile?: CompanyProfile): CompanyInput {
  if (!profile) return EMPTY_COMPANY;
  const { name, summary, aelp_publications, ways_to_act } = profile;
  return { name, summary, aelp_publications, ways_to_act };
}

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function CompanyEditor({ profile }: { profile?: CompanyProfile }) {
  const router = useRouter();
  const pathname = usePathname();
  const [saved, setSaved] = useState(() => toInput(profile));
  const [company, setCompany] = useState(saved);
  const [savedNotes, setSavedNotes] = useState<Record<number, string>>(() =>
    Object.fromEntries((profile?.issues ?? []).map((issue) => [issue.id, issue.note])),
  );
  const [notes, setNotes] = useState(savedNotes);
  const [errors, setErrors] = useState<CompanyErrors>({});
  const [saving, setSaving] = useState(false);

  const fields = Object.keys(PROFILE_FIELD_LABELS) as ProfileField[];
  const missing = fields.filter((field) => !company[field].trim());
  const changedNotes = Object.keys(notes)
    .map(Number)
    .filter((tagId) => notes[tagId] !== savedNotes[tagId]);
  const dirty =
    changedNotes.length > 0 ||
    (Object.keys(company) as (keyof CompanyInput)[]).some((key) => company[key] !== saved[key]);
  const title = company.name.trim() || (profile ? "Untitled company" : "New company");

  function update<K extends keyof CompanyInput>(key: K, value: CompanyInput[K]) {
    setCompany((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    const result = await saveCompany(profile?.id ?? null, company);
    if (!result.ok) {
      setSaving(false);
      if (result.sessionExpired) {
        router.push(`/auth/login?next=${encodeURIComponent(pathname)}`);
        return;
      }
      setErrors(result.errors ?? {});
      if (result.message) toast.error(result.message);
      return;
    }
    setSaved(company);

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
    { id: "intro", label: "Intro" },
    { id: "publications", label: "AELP publications" },
    ...(profile ? [{ id: "issues", label: `Issues · ${profile.issues.length}` }] : []),
    ...(profile ? [{ id: "entries", label: `Entries · ${profile.entries.length}` }] : []),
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
              href={`/companies/${slugify(saved.name)}`}
              target="_blank"
              className="inline-flex items-center gap-1 text-sm font-medium text-[#c41f2c] hover:underline"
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
            className="bg-[#c41f2c] text-white hover:bg-[#a51a25]"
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
            description="Reports, letters, and other AELP work about this company."
          >
            <textarea
              aria-label="AELP publications"
              className={textareaClass}
              value={company.aelp_publications}
              onChange={(e) => update("aelp_publications", e.target.value)}
            />
          </CompanySection>

          {profile && (
            <CompanyIssues
              name={saved.name}
              issues={profile.issues}
              notes={notes}
              enabled={profile.notesEnabled}
              onChange={(tagId, note) => setNotes((prev) => ({ ...prev, [tagId]: note }))}
            />
          )}

          {profile && (
            <CompanyEntries companyId={profile.id} name={saved.name} entries={profile.entries} />
          )}
        </form>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <div className="rounded-xl border bg-card p-5 text-sm">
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

          <nav className="rounded-xl border bg-card p-5 text-sm">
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
        </aside>
      </div>
    </div>
  );
}
