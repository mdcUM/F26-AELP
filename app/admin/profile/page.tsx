import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ProfileForm } from "@/components/admin/profile-form";
import { getAdminUser } from "@/lib/admin/current-user";

async function ProfileContent() {
  const user = await getAdminUser();
  if (!user) redirect("/auth/login");

  return <ProfileForm name={user.name} email={user.email} avatarUrl={user.avatarUrl} />;
}

export default function ProfilePage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Profile</h1>
        <p className="text-sm text-muted-foreground">
          Your name and picture as other editors see them.
        </p>
      </div>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading profile...</p>}>
        <ProfileContent />
      </Suspense>
    </div>
  );
}
