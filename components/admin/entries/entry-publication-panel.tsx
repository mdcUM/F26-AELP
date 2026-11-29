import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { EntryStatus } from "@/lib/types";
import { StatusBadge } from "./status-badge";

type Props = {
  status: EntryStatus;
  saving: boolean;
  message: string;
  onSave: (status: EntryStatus) => void;
};

export function EntryPublicationPanel({ status, saving, message, onSave }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Publication</CardTitle>
        <CardAction>
          <StatusBadge status={status} />
        </CardAction>
        <CardDescription>
          {status === "published"
            ? "This entry is live on the public site."
            : "This entry is not visible on the public site yet."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <Button disabled={saving} onClick={() => onSave("published")}>
          {saving ? "Saving..." : "Publish"}
        </Button>
        <Button variant="outline" disabled={saving} onClick={() => onSave("draft")}>
          Save draft
        </Button>
        {message && <p className="pt-2 text-sm text-muted-foreground">{message}</p>}
      </CardContent>
    </Card>
  );
}
