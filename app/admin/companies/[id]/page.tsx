import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CompanyForm } from "@/components/admin/companies/company-form";

async function EditCompany({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const companyId = Number(id);
  if (!Number.isInteger(companyId)) notFound();

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) redirect("/auth/login");

  const { data } = await supabase
    .from("companies")
    .select("id, name, summary, aelp_publications, ways_to_act")
    .eq("id", companyId)
    .maybeSingle();
  if (!data) notFound();

  return (
    <CompanyForm
      id={data.id}
      initial={{
        name: data.name ?? "",
        summary: data.summary ?? "",
        aelp_publications: data.aelp_publications ?? "",
        ways_to_act: data.ways_to_act ?? "",
      }}
    />
  );
}

export default function EditCompanyPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Edit company</h1>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading...</p>}>
        <EditCompany params={params} />
      </Suspense>
    </div>
  );
}