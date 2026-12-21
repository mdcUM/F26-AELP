"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Plus, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { saveQuestionnaire } from "@/app/admin/questionnaire/actions";
import { SortableList } from "@/components/admin/sortable-list";
import { SubmissionPage } from "@/components/submission-page";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  cleanQuestionnaire,
  LIMITS,
  questionnaireErrors,
  type Questionnaire,
  type TextKey,
} from "@/lib/questionnaire/config";
import { DEFAULT_QUESTIONNAIRE } from "@/lib/questionnaire/defaults";
import { fromDraft, newKey, toDraft, type Draft, type DraftQuestion } from "./draft";
import { PageText } from "./page-text";
import { QuestionCard } from "./question-card";

const TABS = [
  { value: "questions", label: "Questions" },
  { value: "text", label: "Page text" },
  { value: "preview", label: "Preview" },
] as const;
type Tab = (typeof TABS)[number]["value"];

export function QuestionnaireEditor({
  initialForm,
  notice,
  canManage,
}: {
  initialForm: Questionnaire;
  /** Why the form can't be changed right now. */
  notice: string | null;
  canManage: boolean;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialForm);
  const [draft, setDraft] = useState<Draft>(() => toDraft(initialForm));
  const [tab, setTab] = useState<Tab>("questions");
  const [open, setOpen] = useState<string[]>([]);
  const [showErrors, setShowErrors] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);

  const form = fromDraft(draft);
  const errors = showErrors ? questionnaireErrors(form) : {};
  const dirty = JSON.stringify(form) !== JSON.stringify(fromDraft(toDraft(saved)));
  const disabled = !canManage || saving;

  // Closing or reloading the tab would lose the edits, so the browser asks first.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function update(changes: Partial<Draft>) {
    setDraft((prev) => ({ ...prev, ...changes }));
  }
  function updateQuestion(id: string, changes: Partial<DraftQuestion>) {
    setDraft((prev) => ({
      ...prev,
      questions: prev.questions.map((q) => (q.id === id ? { ...q, ...changes } : q)),
    }));
  }
  function updateText(key: TextKey, value: string) {
    setDraft((prev) => ({ ...prev, text: { ...prev.text, [key]: value } }));
  }

  function addQuestion() {
    const id = `q-${newKey()}`;
    const added: DraftQuestion = {
      id,
      type: "short",
      label: "",
      placeholder: "",
      help: "",
      required: false,
      hidden: false,
      options: [],
      other: false,
    };
    update({ questions: [...draft.questions, added] });
    setOpen((prev) => [...prev, id]);
    requestAnimationFrame(() => document.getElementById(`${id}-label`)?.focus());
  }

  async function handleSave() {
    const found = questionnaireErrors(form);
    setShowErrors(true);
    if (Object.keys(found).length > 0) {
      const questions = draft.questions.filter(
        (q) => found[q.id] || (q.type === "contact" && found.consentLabel),
      );
      setOpen((prev) => [...new Set([...prev, ...questions.map((q) => q.id)])]);
      setTab(questions.length > 0 ? "questions" : "text");
      toast.error("Fix the highlighted fields.");
      return;
    }

    setSaving(true);
    try {
      const result = await saveQuestionnaire(form);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      setSaved(result.form);
      setDraft(toDraft(result.form));
      setShowErrors(false);
      toast.success("Questionnaire saved. The public form is updated.");
      router.refresh();
    } catch {
      toast.error("Couldn't save. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">Questionnaire</h1>
          <p className="text-sm text-muted-foreground">
            Everything on the public report form. Changes go live when you save.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {dirty && <span className="text-sm text-amber-700">Unsaved changes</span>}
          <Link
            href="/submit"
            target="_blank"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#B92E36] hover:underline"
          >
            View form <ArrowUpRight className="size-4" />
          </Link>
          {canManage && (
            <>
              {dirty && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={saving}
                  onClick={() => {
                    setDraft(toDraft(saved));
                    setShowErrors(false);
                  }}
                  className="h-10 px-4"
                >
                  Discard
                </Button>
              )}
              <Button
                type="button"
                disabled={!dirty || saving}
                onClick={handleSave}
                className="h-10 bg-[#B92E36] px-4 text-white hover:bg-[#A8262E]"
              >
                {saving ? "Saving..." : "Save changes"}
              </Button>
            </>
          )}
        </div>
      </div>

      {notice && (
        <p role="status" className="border border-l-[3px] border-l-[#B92E36] bg-card p-4 text-sm">
          {notice}
        </p>
      )}

      <div role="group" aria-label="Section" className="flex gap-1 border-b">
        {TABS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={tab === value}
            onClick={() => setTab(value)}
            className={`-mb-px border-b-2 px-4 py-2.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
              tab === value
                ? "border-[#B92E36] font-medium"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "questions" && (
        <div className="flex flex-col gap-4">
          <SortableList
            id="questions"
            items={draft.questions}
            keyOf={(q) => q.id}
            nameOf={(q) => q.label || "untitled question"}
            onReorder={(questions) => update({ questions })}
            disabled={disabled}
            className="flex flex-col gap-2"
            rowClassName="border px-3 py-2.5"
          >
            {(q) => (
              <QuestionCard
                question={q}
                open={open.includes(q.id)}
                error={errors[q.id]}
                disabled={disabled}
                text={draft.text}
                textErrors={errors}
                onToggle={() =>
                  setOpen((prev) =>
                    prev.includes(q.id) ? prev.filter((id) => id !== q.id) : [...prev, q.id],
                  )
                }
                onChange={(changes) => updateQuestion(q.id, changes)}
                onTextChange={updateText}
                onDelete={() =>
                  setDraft((prev) => ({
                    ...prev,
                    questions: prev.questions.filter((other) => other.id !== q.id),
                  }))
                }
              />
            )}
          </SortableList>
          {canManage && (
            <div className="flex flex-wrap justify-between gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={saving || draft.questions.length >= LIMITS.questions}
                onClick={addQuestion}
                className="h-10 px-4"
              >
                <Plus />
                Add question
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={saving}
                onClick={() => setResetting(true)}
                className="h-10 px-4 text-muted-foreground"
              >
                <RotateCcw />
                Start over from the original form
              </Button>
            </div>
          )}
        </div>
      )}

      {tab === "text" && (
        <PageText
          draft={draft}
          errors={errors}
          disabled={disabled}
          onTextChange={updateText}
          onStepsChange={(steps) => update({ steps })}
        />
      )}

      {tab === "preview" && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">
            This includes your unsaved changes. You can try it out, and nothing is sent.
          </p>
          <div className="flex justify-center border bg-background">
            <SubmissionPage form={cleanQuestionnaire(form)} preview />
          </div>
        </div>
      )}

      <AlertDialog open={resetting} onOpenChange={setResetting}>
        <AlertDialogContent className="rounded-none [&_*]:rounded-none">
          <AlertDialogHeader>
            <AlertDialogTitle>Start over from the original form?</AlertDialogTitle>
            <AlertDialogDescription>
              This brings back the original questions, choices, and page text, and removes the
              questions you added. Nothing changes on the public form until you save.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              type="button"
              onClick={() => {
                setDraft(toDraft(DEFAULT_QUESTIONNAIRE));
                setOpen([]);
                setShowErrors(false);
                setResetting(false);
              }}
              className="bg-[#B92E36] text-white hover:bg-[#A8262E]"
            >
              Start over
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
