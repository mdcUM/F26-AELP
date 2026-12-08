import Link from "next/link";
import { articleSettings } from "@/lib/mock-data";
import { SiteLogo } from "./site-logo";

export function SubmitHeader() {
  return (
    <header className="w-full">
      {/* logo bar */}
      <div className="w-full border-b border-border">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <SiteLogo/>
          {}
        </div>
      </div>
    </header>
  );
}
