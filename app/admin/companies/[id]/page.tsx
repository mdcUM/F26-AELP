import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CompanyEditor } from "@/components/admin/companies/company-editor";
import { getAccess } from "@/lib/admin/access";
import { getCompanyProfile } from "@/lib/companies/profile";

async function EditCompany({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const companyId = Number(id);
  if (!Number.isInteger(companyId)) notFound();

  const { data: auth } = await (await createClient()).auth.getClaims();
  if (!auth) redirect("/auth/login");

  const profile = await getCompanyProfile(companyId);
  if (!profile) notFound();

  const access = await getAccess();
  return (
    <CompanyEditor
      key={profile.id}
      profile={profile}
      canDelete={!!access?.can("companies.delete")}
    />
  );
}

export default function EditCompanyPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading company...</p>}>
      <EditCompany params={params} />
    </Suspense>
  );
}
