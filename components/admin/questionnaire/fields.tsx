import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** A labeled text box, or a taller one with `long`. */
export function TextField({
  id,
  label,
  hint,
  error,
  long = false,
  onChange,
  ...props
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  long?: boolean;
  value: string;
  maxLength: number;
  placeholder?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="grid content-start gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {long ? (
        <textarea
          id={id}
          aria-invalid={Boolean(error)}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-20 w-full border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
          {...props}
        />
      ) : (
        <Input
          id={id}
          aria-invalid={Boolean(error)}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 px-3"
          {...props}
        />
      )}
      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}
