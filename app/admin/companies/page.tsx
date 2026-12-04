import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CompaniesTable } from "@/components/admin/companies/companies-table";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

async function CompaniesList() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data, error } = await supabase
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
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Companies</h1>
        <Link href="/admin/companies/new" className={buttonVariants({ size: "sm" })}>
          Add company
        </Link>
      </div>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading...</p>}>
        <CompaniesList />
      </Suspense>
    </div>
  );
}