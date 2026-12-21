import { Suspense } from "react";
import { SettingsForm } from "@/components/admin/settings/settings-form";
import { getAccess } from "@/lib/admin/access";
import { getSettings } from "@/lib/settings/queries";

async function Settings() {
  const [{ hidden, updatedAt, error }, access] = await Promise.all([getSettings(), getAccess()]);
  return (
    <SettingsForm
      key={updatedAt}
      initialVersion={updatedAt}
      initialHidden={hidden}
      notice={error}
      canManage={!error && !!access?.can("settings.manage")}
    />
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading settings...</p>}>
      <Settings />
    </Suspense>
  );
}
