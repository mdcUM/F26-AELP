import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { EntryStatus } from "@/lib/types";

type Props = {
  status: EntryStatus;
  saving: boolean;
  onSave: (status: EntryStatus) => void;
};

export function EntryPublicationPanel({ status, saving, onSave }: Props) {
  const published = status === "published";
  return (
    <Card className="[--card-spacing:--spacing(5)]">
      <CardContent className="flex flex-col gap-4">
        <h2 className="font-medium">Publication</h2>

        <p className="text-sm text-muted-foreground">
          {published
            ? "This entry is live on the public site."
            : "This entry is not visible on the public site yet."}
        </p>

        <div className="flex flex-col gap-2">
          <Button
            className="h-10 bg-[#c41f2c] text-white hover:bg-[#a51a25]"
            disabled={saving}
            onClick={() => onSave("published")}
          >
            {saving ? "Saving..." : published ? "Publish changes" : "Publish"}
          </Button>
          <Button
            variant="outline"
            className="h-10"
            disabled={saving}
            onClick={() => onSave("draft")}
          >
            {published ? "Unpublish and save changes" : "Save draft"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
