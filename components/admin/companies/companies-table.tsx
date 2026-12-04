"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { DeleteCompanyButton } from "@/components/admin/companies/delete-company-button";

export type CompanyRow = {
  id: number;
  name: string | null;
  summary: string | null;
  created_at: string;
};

export function CompaniesTable({ companies }: { companies: CompanyRow[] }) {
  if (companies.length === 0) {
    return <p className="text-sm text-muted-foreground">No companies yet.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-md border">
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-muted/50">
          <tr>
            <th className="p-3 font-medium">Name</th>
            <th className="p-3 font-medium">Summary</th>
            <th className="p-3 font-medium">Added</th>
            <th className="p-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {companies.map((c) => (
            <tr key={c.id} className="border-b last:border-0">
              <td className="p-3 font-medium">
                <Link href={`/admin/companies/${c.id}`} className="hover:underline">
                  {c.name ?? "(unnamed)"}
                </Link>
              </td>
              <td className="max-w-md truncate p-3 text-muted-foreground">
                {c.summary ?? "No summary"}
              </td>
              <td className="p-3 text-muted-foreground" suppressHydrationWarning>
                {new Date(c.created_at).toLocaleDateString("en-US")}
              </td>
              <td className="p-3">
                <div className="flex items-center justify-end gap-2">
                  <Link
                    href={`/admin/companies/${c.id}`}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    Edit
                  </Link>
                  <DeleteCompanyButton id={c.id} name={c.name ?? "this company"} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}