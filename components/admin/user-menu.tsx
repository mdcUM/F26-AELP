"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut, User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createClient } from "@/lib/supabase/client";
import { UserAvatar } from "./user-avatar";

const itemClass = "gap-2.5 px-3 py-2.5 text-[15px] [&_svg:not([class*='size-'])]:size-[18px]";

type Props = {
  name: string;
  email: string;
  avatarUrl: string | null;
};

export function UserMenu({ name, email, avatarUrl }: Props) {
  const router = useRouter();

  async function signOut() {
    await createClient().auth.signOut();
    router.push("/auth/login");
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2.5 px-2 py-1.5 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
        <UserAvatar name={name} avatarUrl={avatarUrl} size={32} />
        <span className="max-w-40 truncate text-sm font-medium">{name}</span>
        <ChevronDown className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="rounded-none [&_*]:rounded-none w-64 p-1.5">
        <DropdownMenuLabel className="flex flex-col items-center gap-1 px-3 pt-4 pb-3 text-center font-normal">
          <UserAvatar name={name} avatarUrl={avatarUrl} size={64} />
          <span className="mt-2 max-w-full truncate text-base font-semibold text-foreground">
            {name}
          </span>
          <span className="max-w-full truncate text-sm text-muted-foreground">{email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="flex flex-col gap-1 py-1">
          <DropdownMenuItem asChild className={itemClass}>
            <Link href="/admin/profile">
              <User />
              Profile
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={signOut} className={itemClass}>
            <LogOut />
            Sign out
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
