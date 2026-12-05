import Link from "next/link";
import { Lock } from "lucide-react";

export default function NoAccessPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-24 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-muted">
        <Lock className="size-5 text-muted-foreground" />
      </span>
      <h1 className="text-xl font-semibold">You don&apos;t have access to this page</h1>
      <p className="text-sm text-muted-foreground">
        Ask the owner to give you access from the Members page.
      </p>
      <Link href="/admin" className="text-sm font-medium text-[#c41f2c] hover:underline">
        Back to admin home
      </Link>
    </div>
  );
}
