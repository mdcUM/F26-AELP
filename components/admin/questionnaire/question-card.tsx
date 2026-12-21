"use client";

import { ChevronDown } from "lucide-react";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { ToggleSwitch } from "@/components/admin/toggle-switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CUSTOM_TYPES,
  isBuiltIn,
  isLocked,
  LIMITS,
  TYPE_LABELS,
  type CustomType,
  type TextKey,
} from "@/lib/questionnaire/config";
import type { DraftQuestion } from "./draft";
import { TextField } from "./fields";
import { OptionList } from "./option-list";

/** Where a built-in question's answer goes, so rewording it doesn't change what it's for. */
const REVIEW_NAMES: Record<string, string> = {
  company: "the report's title",
  description: "“What they reported”",
  industry: "“Industry”",
  state: "“State”",
  timeframe: "“Timeframe”",
  reporterRole: "“Reporter role”",
  contact: "“Contact”",
};

function SwitchRow({
  id,
  label,
  hint,
  ...props
}: {
  id: string;
  label: string;
  hint?: string;
  checked: boolean;
  disabled: boolean;
  onCheckedChange: (on: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border px-3 py-2.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
        {hint && <span className="block text-xs font-normal text-muted-foreground">{hint}</span>}
      </label>
      <ToggleSwitch id={id} {...props} />
    </div>
  );
}

export function QuestionCard({
  question,
  open,
  error,
  disabled,
  text,
  textErrors,
  onToggle,
  onChange,
  onTextChange,
  onDelete,
}: {
  question: DraftQuestion;
  open: boolean;
  error?: string;
  disabled: boolean;
  text: Record<TextKey, string>;
  textErrors: Record<string, string>;
  onToggle: () => void;
  onChange: (changes: Partial<DraftQuestion>) => void;
  onTextChange: (key: TextKey, value: string) => void;
  onDelete: () => void;
}) {
  const { id, type } = question;
  const locked = isLocked(id);
  const builtIn = isBuiltIn(id);
  const name = question.label.trim() || "Untitled question";

  return (
    <div className={question.hidden ? "text-muted-foreground" : ""}>
      <div className="flex min-h-9 items-center gap-4">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-2 py-1 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ChevronDown
            className={`size-4 shrink-0 text-muted-foreground transition-transform ${open ? "" : "-rotate-90"}`}
          />
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium">{name}</span>
            <span className="block text-xs text-muted-foreground">
              {TYPE_LABELS[type]}
              {type === "choice" && ` · ${question.options.length} choices`}
              {` · ${question.required ? "Required" : "Optional"}`}
            </span>
          </span>
        </button>
        {locked ? (
          <span className="shrink-0 text-xs text-muted-foreground">Always shown</span>
        ) : (
          <span className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
            <span aria-hidden>{question.hidden ? "Hidden" : "Shown"}</span>
            <ToggleSwitch
              aria-label={`Show ${name}`}
              checked={!question.hidden}
              disabled={disabled}
              onCheckedChange={(on) => onChange({ hidden: !on })}
            />
          </span>
        )}
      </div>
      {error && <p className="pl-6 text-sm text-destructive">{error}</p>}

      {open && (
        <fieldset
          disabled={disabled}
          className="mt-3 flex min-w-0 flex-col gap-4 border-0 border-t p-0 pt-4 pb-1 text-foreground"
        >
          <TextField
            id={`${id}-label`}
            label="Question"
            value={question.label}
            maxLength={LIMITS.label}
            onChange={(label) => onChange({ label })}
            hint={
              builtIn
                ? `The answer appears as ${REVIEW_NAMES[id]} in the review queue, so keep the question about the same thing.`
                : undefined
            }
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id={`${id}-placeholder`}
              label="Example text"
              hint="Gray text shown before someone answers."
              value={question.placeholder}
              maxLength={LIMITS.label}
              onChange={(placeholder) => onChange({ placeholder })}
            />
            {builtIn ? (
              <TextField
                id={`${id}-help`}
                label="Help text"
                hint="Shown under the question."
                value={question.help}
                maxLength={LIMITS.text}
                onChange={(help) => onChange({ help })}
              />
            ) : (
              <div className="grid content-start gap-1.5">
                <Label htmlFor={`${id}-type`}>Kind of answer</Label>
                <Select
                  value={type}
                  onValueChange={(value) => onChange({ type: value as CustomType })}
                  disabled={disabled}
                >
                  <SelectTrigger id={`${id}-type`} className="w-full data-[size=default]:h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent position="popper" className="rounded-none [&_*]:rounded-none">
                    {CUSTOM_TYPES.map((value) => (
                      <SelectItem key={value} value={value}>
                        {TYPE_LABELS[value]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          {!builtIn && (
            <TextField
              id={`${id}-help`}
              label="Help text"
              hint="Shown under the question."
              value={question.help}
              maxLength={LIMITS.text}
              onChange={(help) => onChange({ help })}
            />
          )}

          {type === "choice" && (
            <OptionList
              id={id}
              options={question.options}
              disabled={disabled}
              onChange={(options) => onChange({ options })}
            />
          )}

          {type === "contact" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="consentLabel"
                label="Follow-up checkbox"
                value={text.consentLabel}
                maxLength={LIMITS.text}
                error={textErrors.consentLabel}
                onChange={(value) => onTextChange("consentLabel", value)}
              />
              <TextField
                id="consentNote"
                label="Note under the checkbox"
                value={text.consentNote}
                maxLength={LIMITS.text}
                onChange={(value) => onTextChange("consentNote", value)}
              />
            </div>
          )}

          {!locked && (
            <div className="grid gap-4 sm:grid-cols-2">
              <SwitchRow
                id={`${id}-required`}
                label="Required"
                hint={
                  type === "contact"
                    ? "People can no longer report anonymously."
                    : "People have to answer this."
                }
                checked={question.required}
                disabled={disabled}
                onCheckedChange={(required) => onChange({ required })}
              />
              {type === "choice" && (
                <SwitchRow
                  id={`${id}-other`}
                  label="Add “Other”"
                  hint="Lets people type their own answer."
                  checked={question.other}
                  disabled={disabled}
                  onCheckedChange={(other) => onChange({ other })}
                />
              )}
            </div>
          )}

          {!builtIn && !disabled && (
            <ConfirmDelete
              label="Delete question"
              title={`Delete “${name}”?`}
              description="It's removed from the form once you save. Answers people already gave stay on their reports."
              confirmLabel="Delete question"
              onDelete={async () => onDelete()}
              className="self-start"
            />
          )}
        </fieldset>
      )}
    </div>
  );
}
