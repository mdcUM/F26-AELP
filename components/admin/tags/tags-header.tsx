import { NewTagButton } from "@/components/admin/tags/new-tag-button";

export function TagsHeader({ total }: { total?: number }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          Tags
          {total !== undefined && (
            <span className="ml-3 font-normal text-muted-foreground">{total}</span>
          )}
        </h1>
        <p className="text-sm text-muted-foreground">
          The issues entries are filed under. Add a tag here, then attach it to entries from the
          entry editor.
        </p>
      </div>
      <NewTagButton />
    </div>
  );
}
