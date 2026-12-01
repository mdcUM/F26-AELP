"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveCompany } from "@/app/admin/companies/actions";
import { usePathname, useRouter } from "next/navigation";
import {
  EMPTY_COMPANY,
  type CompanyErrors,
  type CompanyInput,
} from "@/lib/companies/validation";

const textareaClass =
  "border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring min-h-28 w-full rounded-md border px-3 py-2 text-sm outline-none focus-visible:ring-2";

export function CompanyForm({
  id = null,
  initial = EMPTY_COMPANY,
}: {
  id?: number | null;
  initial?: CompanyInput;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [company, setCompany] = useState<CompanyInput>(initial);
  const [errors, setErrors] = useState<CompanyErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function update<K extends keyof CompanyInput>(key: K, value: CompanyInput[K]) {
    setCompany((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setMessage(null);

    const result = await saveCompany(id, company);
    if (!result.ok) {
        if (result.sessionExpired) {
            router.push(`/auth/login?next=${encodeURIComponent(pathname)}`);
            return;
        }
        setErrors(result.errors ?? {});
        setMessage(result.message ?? null);
        setSaving(false);
        return;
    }

    router.push("/admin/companies");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-2xl flex-col gap-6" noValidate>
      <div className="grid gap-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" value={company.name} onChange={(e) => update("name", e.target.value)} />
        {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="summary">Summary (optional)</Label>
        <textarea
          id="summary"
          className={textareaClass}
          value={company.summary}
          onChange={(e) => update("summary", e.target.value)}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="aelp_publications">AELP publications (optional)</Label>
        <textarea
          id="aelp_publications"
          className={textareaClass}
          value={company.aelp_publications}
          onChange={(e) => update("aelp_publications", e.target.value)}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="ways_to_act">Ways to act (optional)</Label>
        <textarea
          id="ways_to_act"
          className={textareaClass}
          value={company.ways_to_act}
          onChange={(e) => update("ways_to_act", e.target.value)}
        />
      </div>

      {message && <p className="text-sm text-red-500">{message}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : id ? "Save changes" : "Add company"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.push("/admin/companies")}>
          Cancel
        </Button>
      </div>
    </form>
  );
}