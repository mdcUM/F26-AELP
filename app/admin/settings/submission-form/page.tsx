import { Suspense } from "react";
import { redirect } from "next/navigation";
import { SubmissionFormEditor } from "@/components/admin/settings/submission-form-editor";
import { getAccess } from "@/lib/admin/access";
import { getSubmissionSettings } from "@/lib/settings/queries";

async function Editor() {
  const access = await getAccess();
  if (!access?.can("settings.view")) redirect("/admin/no-access");

  const { options, hidden, updatedAt, notice } = await getSubmissionSettings();
  if (!options) return <p role="alert">Couldn’t load the submission form. {notice}</p>;
  return (
    <SubmissionFormEditor
      key={updatedAt}
      options={options}
      hidden={hidden}
      updatedAt={updatedAt}
      notice={notice}
      canManage={!notice && access.can("settings.manage")}
    />
  );
}

export default function SubmissionFormPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading form...</p>}>
      <Editor />
    </Suspense>
  );
}
