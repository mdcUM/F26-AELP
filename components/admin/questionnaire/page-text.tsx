"use client";

import { Plus, Trash2 } from "lucide-react";
import { SortableList } from "@/components/admin/sortable-list";
import { Button } from "@/components/ui/button";
import { LIMITS, type TextKey } from "@/lib/questionnaire/config";
import { newKey, type Draft, type DraftStep } from "./draft";
import { TextField } from "./fields";

type TextInput = { key: TextKey; label: string; hint?: string; long?: boolean };

const SECTIONS: { title: string; description: string; fields: TextInput[] }[] = [
  {
    title: "Introduction",
    description: "The text beside the form.",
    fields: [
      { key: "eyebrow", label: "Small line above the title" },
      { key: "title", label: "Title" },
      { key: "intro", label: "Introduction", long: true },
    ],
  },
  {
    title: "Sending the form",
    description: "The button at the bottom and the note beside it.",
    fields: [
      { key: "submitLabel", label: "Button" },
      { key: "footnote", label: "Note", long: true },
    ],
  },
  {
    title: "After it's sent",
    description: "What people see once their report goes through.",
    fields: [
      { key: "thanksTitle", label: "Title" },
      { key: "thanksBody", label: "Message", long: true },
      {
        key: "thanksContact",
        label: "Extra message about follow-up",
        hint: "Added to the message while the email question is shown.",
        long: true,
      },
    ],
  },
];

export function PageText({
  draft,
  errors,
  disabled,
  onTextChange,
  onStepsChange,
}: {
  draft: Draft;
  errors: Record<string, string>;
  disabled: boolean;
  onTextChange: (key: TextKey, value: string) => void;
  onStepsChange: (steps: DraftStep[]) => void;
}) {
  const { steps, text } = draft;
  const updateStep = (key: string, changes: Partial<DraftStep>) =>
    onStepsChange(steps.map((step) => (step.key === key ? { ...step, ...changes } : step)));

  return (
    <fieldset
      disabled={disabled}
      className="grid min-w-0 items-start gap-6 border-0 p-0 lg:grid-cols-2"
    >
      {SECTIONS.map((section) => (
        <section key={section.title} className="border bg-card">
          <div className="border-b p-5">
            <h2 className="font-medium">{section.title}</h2>
            <p className="text-sm text-muted-foreground">{section.description}</p>
          </div>
          <div className="flex flex-col gap-4 p-5">
            {section.fields.map(({ key, ...field }) => (
              <TextField
                key={key}
                id={key}
                {...field}
                value={text[key]}
                maxLength={LIMITS.text}
                error={errors[key]}
                onChange={(value) => onTextChange(key, value)}
              />
            ))}
          </div>
        </section>
      ))}

      <section className="border bg-card">
        <div className="border-b p-5">
          <h2 className="font-medium">What happens next</h2>
          <p className="text-sm text-muted-foreground">
            The numbered steps under the introduction. Drag to reorder.
          </p>
        </div>
        <div className="flex flex-col gap-3 p-5">
          <SortableList
            id="steps"
            items={steps}
            keyOf={(step) => step.key}
            nameOf={(step, i) => step.title || `step ${i + 1}`}
            onReorder={onStepsChange}
            disabled={disabled}
            className="flex flex-col gap-3 empty:hidden"
            rowClassName="border p-3"
          >
            {(step, i) => (
              <div className="flex flex-col gap-3">
                <TextField
                  id={`${step.key}-title`}
                  label={`Step ${i + 1}`}
                  value={step.title}
                  maxLength={LIMITS.label}
                  error={errors[`step-${i}`]}
                  onChange={(title) => updateStep(step.key, { title })}
                />
                <TextField
                  id={`${step.key}-body`}
                  label="Details"
                  long
                  value={step.body}
                  maxLength={LIMITS.text}
                  onChange={(body) => updateStep(step.key, { body })}
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={step.contactOnly}
                      onChange={(e) => updateStep(step.key, { contactOnly: e.target.checked })}
                      className="size-4 accent-[#B92E36]"
                    />
                    Only show while the email question is shown
                  </label>
                  {!disabled && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => onStepsChange(steps.filter((s) => s.key !== step.key))}
                      className="text-muted-foreground hover:text-[#B92E36]"
                    >
                      <Trash2 />
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            )}
          </SortableList>
          {!disabled && steps.length < LIMITS.steps && (
            <Button
              type="button"
              variant="outline"
              className="self-start"
              onClick={() =>
                onStepsChange([...steps, { key: newKey(), title: "", body: "", contactOnly: false }])
              }
            >
              <Plus />
              Add step
            </Button>
          )}
        </div>
      </section>
    </fieldset>
  );
}
