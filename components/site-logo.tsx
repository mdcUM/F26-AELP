import Link from "next/link";
import Image from "next/image";

export function SiteLogo({ small = false }: { small?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="American Economic Liberties Project home"
      className={`flex items-center justify-center transition-opacity hover:opacity-90 ${
          small ? "size-14 p-0" : "size-24 p-0"
        }`}
    >
      <Image
        src="/logo.png"
        width={small ? 500 : 700}
        height={small ? 500 : 700}
        alt="American Economic Liberties Project logo"
      />
    </Link>
  );
}