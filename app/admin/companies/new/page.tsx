import { CompanyForm } from "@/components/admin/companies/company-form";

export default function NewCompanyPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Add company</h1>
      <CompanyForm />
    </div>
  );
}