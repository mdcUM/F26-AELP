import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { CompaniesTable } from "@/components/admin/companies/companies-table";

async function CompaniesList() {
  // The admin client bypasses RLS, so confirm someone is logged in first
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data, error } = await createAdminClient()
    .from("companies")
    .select("id, name, summary, created_at")
    .order("name", { ascending: true });

  if (error) {
    console.error("load companies failed", error.message);
    return <p className="text-sm text-red-500">Could not load companies.</p>;
  }
  return <CompaniesTable companies={data ?? []} />;
}

export default function AdminCompaniesPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Companies</h1>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading...</p>}>
        <CompaniesList />
      </Suspense>
    </div>
  );
}