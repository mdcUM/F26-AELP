import Link from "next/link";

export function SiteLogo({ small = false }: { small?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="American Economic Liberties Project home"
      className={`flex items-center justify-center bg-brand transition-opacity hover:opacity-90 ${
          small ? "size-14 p-2" : "size-24 p-3"
        }`}
    >
      <span
        className={`text-center font-bold uppercase leading-[1.35] tracking-[0.2em] text-white ${
          small ? "text-[6px]" : "text-[9px]"
        }`}
      >
        American
        <br />
        Economic
        <br />
        Liberties
        <br />
        Project
      </span>
    </Link>
  );
}