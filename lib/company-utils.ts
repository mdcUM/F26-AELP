import { createClient } from "@/lib/supabase/server";

export type PublicCompany = {
  id: number;
  name: string | null;
  summary: string | null;
  // Missing until supabase/migrations/20261213_company_links.sql has been run.
  publication_links?: unknown;
  action_links?: unknown;
  // Missing until supabase/migrations/20261209_company_profile_fields.sql has been run.
  industry?: string | null;
  headquarters?: string | null;
  key_concerns?: string | null;
  founded_year?: number | null;
  antitrust_status?: string | null;
  updated_at?: string | null;
};

// Retrieve a company by its id
export async function getCompanyById(id: number): Promise<PublicCompany | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("companies").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data as PublicCompany | null;
}
