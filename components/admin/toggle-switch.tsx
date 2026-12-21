import { Switch } from "radix-ui";

export function ToggleSwitch(props: React.ComponentProps<typeof Switch.Root>) {
  return (
    <Switch.Root
      {...props}
      className="h-5 w-9 shrink-0 bg-muted-foreground/40 p-0.5 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 data-[state=checked]:bg-[#B92E36]"
    >
      <Switch.Thumb className="block size-4 bg-white transition-transform data-[state=checked]:translate-x-4" />
    </Switch.Root>
  );
}
