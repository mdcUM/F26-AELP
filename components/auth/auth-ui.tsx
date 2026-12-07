import Link from "next/link";
import { SiteLogo } from "@/components/site-logo";

export const authInputClass = "h-11 rounded-none bg-background px-3";
export const authButtonClass =
  "h-11 w-full rounded-none bg-[#B92E36] text-[14px] font-medium tracking-[0.12em] text-white uppercase hover:bg-[#9c262d]";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-muted/40">
      <header className="flex h-20 items-center gap-3 border-b bg-card px-4">
        <SiteLogo small />
        <span className="text-[14px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
          Admin tools
        </span>
      </header>
      <main className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}

export function AuthCard({
  eyebrow,
  title,
  description,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4">
      <section className="border border-l-[3px] border-l-[#B92E36] bg-card p-8">
        <p className="text-xs font-medium tracking-[0.12em] text-muted-foreground uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <div className="mt-2 text-sm text-muted-foreground">{description}</div>}
        {children && <div className="mt-6">{children}</div>}
      </section>
      {footer && <div className="px-1 text-sm text-muted-foreground">{footer}</div>}
    </div>
  );
}

export function AuthLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="font-medium text-[#B92E36] underline-offset-4 hover:underline">
      {children}
    </Link>
  );
}

export function AuthError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="border-l-[3px] border-destructive bg-destructive/5 px-3 py-2 text-sm text-destructive">
      {message}
    </p>
  );
}
