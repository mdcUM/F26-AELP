"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LINK_TITLE_MAX, linkErrors, type LinkDraft } from "@/lib/companies/links";

/** Titled links that can be dragged into the order they're shown in. */
export function LinkListEditor({
  id,
  links,
  onChange,
  showErrors,
  titlePlaceholder,
}: {
  id: string;
  links: LinkDraft[];
  onChange: (links: LinkDraft[]) => void;
  showErrors: boolean;
  titlePlaceholder: string;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const from = links.findIndex((link) => link.key === active.id);
    const to = links.findIndex((link) => link.key === over.id);
    onChange(arrayMove(links, from, to));
  }

  return (
    <div className="flex flex-col gap-3">
      <DndContext
        id={id}
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={links.map((link) => link.key)} strategy={verticalListSortingStrategy}>
          <ul className="flex flex-col gap-3 empty:hidden">
            {links.map((link, index) => (
              <LinkRow
                key={link.key}
                link={link}
                position={index + 1}
                showErrors={showErrors}
                titlePlaceholder={titlePlaceholder}
                onChange={(changes) =>
                  onChange(links.map((l) => (l.key === link.key ? { ...l, ...changes } : l)))
                }
                onRemove={() => onChange(links.filter((l) => l.key !== link.key))}
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
      <Button
        type="button"
        variant="outline"
        className="self-start"
        onClick={() => onChange([...links, { key: crypto.randomUUID(), title: "", url: "" }])}
      >
        <Plus />
        Add link
      </Button>
    </div>
  );
}

function LinkRow({
  link,
  position,
  showErrors,
  titlePlaceholder,
  onChange,
  onRemove,
}: {
  link: LinkDraft;
  position: number;
  showErrors: boolean;
  titlePlaceholder: string;
  onChange: (changes: Partial<LinkDraft>) => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: link.key });
  const name = link.title.trim() || `link ${position}`;
  const errors = showErrors ? linkErrors(link) : {};

  return (
    <li
      ref={setNodeRef}
      // Only ever moves up and down.
      style={{ transform: CSS.Translate.toString(transform && { ...transform, x: 0 }), transition }}
      className={`relative flex items-start gap-2 border bg-card p-3 ${isDragging ? "z-10 shadow-lg" : ""}`}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Move ${name}`}
        title="Drag to reorder"
        className="flex h-10 w-6 shrink-0 cursor-grab touch-none items-center justify-center text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 active:cursor-grabbing"
      >
        <GripVertical className="size-4" />
      </button>

      <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
        <div className="grid content-start gap-1">
          <Input
            aria-label={`Title of link ${position}`}
            placeholder={titlePlaceholder}
            value={link.title}
            maxLength={LINK_TITLE_MAX}
            aria-invalid={Boolean(errors.title)}
            onChange={(e) => onChange({ title: e.target.value })}
            className="h-10"
          />
          {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
        </div>
        <div className="grid content-start gap-1">
          <Input
            type="url"
            aria-label={`Address of link ${position}`}
            placeholder="https://"
            value={link.url}
            aria-invalid={Boolean(errors.url)}
            onChange={(e) => onChange({ url: e.target.value })}
            className="h-10"
          />
          {errors.url && <p className="text-sm text-destructive">{errors.url}</p>}
        </div>
      </div>

      <Button
        type="button"
        size="icon"
        variant="ghost"
        aria-label={`Remove ${name}`}
        title="Remove"
        onClick={onRemove}
        className="h-10 text-muted-foreground hover:text-[#B92E36]"
      >
        <Trash2 />
      </Button>
    </li>
  );
}
