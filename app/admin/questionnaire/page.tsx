import { Suspense } from "react";
import { QuestionnaireEditor } from "@/components/admin/questionnaire/questionnaire-editor";
import { getAccess } from "@/lib/admin/access";
import { getQuestionnaire } from "@/lib/settings/queries";

async function Editor() {
  const [{ form, error }, access] = await Promise.all([getQuestionnaire(), getAccess()]);
  return (
    <QuestionnaireEditor
      initialForm={form}
      notice={error}
      canManage={!error && !!access?.can("questionnaire.manage")}
    />
  );
}

export default function QuestionnairePage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading questionnaire...</p>}>
      <Editor />
    </Suspense>
  );
}
