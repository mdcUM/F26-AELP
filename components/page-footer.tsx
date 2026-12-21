import { ArrowRight, Mail } from "lucide-react";

const AELP = "https://www.economicliberties.us";

const featuredLinks = [
  { label: "Browse our work", href: `${AELP}/learn/our-work/`, highlight: true },
  { label: "Meet our team", href: `${AELP}/about/` },
  { label: "Join the fight", href: `${AELP}/act/` },
];

const siteLinks = [
  { label: "Problem", href: `${AELP}/problem/` },
  { label: "About us", href: `${AELP}/about/` },
  { label: "Careers", href: `${AELP}/careers/` },
  { label: "Learn", href: `${AELP}/learn/` },
  { label: "Our work", href: `${AELP}/learn/our-work/` },
  { label: "Act", href: `${AELP}/act/` },
  { label: "Press", href: `${AELP}/press/` },
];

const legalLinks = [
  { label: "Careers", href: `${AELP}/careers/` },
  { label: "Privacy policy", href: `${AELP}/privacy-policy/` },
  { label: "Contact us", href: `${AELP}/contact/` },
];

const external = { target: "_blank", rel: "noopener noreferrer" };
const smallLinkClass =
  "font-display text-xs font-extrabold uppercase tracking-[0.14em] text-[#0F1A2B] transition-colors hover:text-[#CB4B4B] dark:text-foreground dark:hover:text-[#CB4B4B]";

export function SiteFooter() {
  return (
    <footer className="w-full">
      <div className="grid md:grid-cols-[1.3fr_1fr]">
        <nav
          aria-label="Get involved with AELP"
          className="bg-[#0F1A2B] px-6 py-12 sm:px-12 md:py-20 lg:px-24"
        >
          <ul className="border-t border-white/60">
            {featuredLinks.map((link) => (
              <li key={link.label} className="border-b border-white/60">
                <a
                  href={link.href}
                  {...external}
                  className={`flex items-center justify-between gap-4 py-8 lg:py-10 font-display text-2xl font-extrabold uppercase transition-colors hover:text-[#CB4B4B] lg:text-3xl ${
                    link.highlight ? "text-[#CB4B4B]" : "text-white"
                  }`}
                >
                  {link.label}
                  <ArrowRight
                    aria-hidden
                    strokeWidth={3}
                    className="size-8 shrink-0 text-[#CB4B4B]"
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <a
          href={`${AELP}/`}
          {...external}
          aria-label="American Economic Liberties Project home"
          className="flex items-center justify-center bg-[#CB4B4B] px-6 py-16 transition-opacity hover:opacity-90"
        >
          {/* Each word is spread to the same width, like the AELP logo. */}
          <span aria-hidden className="flex w-56 flex-col gap-4 lg:w-64">
            {["American", "Economic", "Liberties", "Project"].map((word) => (
              <span
                key={word}
                className="flex justify-between font-display text-2xl leading-none font-extrabold text-white uppercase lg:text-3xl"
              >
                {[...word].map((letter, i) => (
                  <span key={i}>{letter}</span>
                ))}
              </span>
            ))}
          </span>
        </a>
      </div>

      <div className="relative overflow-hidden bg-background">
        <div
          aria-hidden
          className="absolute top-0 left-0 h-56 w-3/5 bg-[repeating-linear-gradient(45deg,transparent_0_42px,#F0F0F0_42px_66px)] dark:opacity-5"
        />

        <div className="relative flex flex-col gap-12 px-6 py-16 sm:px-12 md:py-20 lg:px-16">
          <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-end md:gap-14">
            <nav aria-label="AELP website">
              <ul className="flex flex-wrap gap-x-8 gap-y-6 md:justify-end lg:gap-x-12">
                {siteLinks.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} {...external} className={smallLinkClass}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <a
              href="https://secure.actblue.com/donate/aelp?source=website"
              {...external}
              className={`self-start border-b-4 border-[#CB4B4B] pb-1 md:self-auto ${smallLinkClass}`}
            >
              Contribute
            </a>
          </div>

          <a
            href={`${AELP}/contact/`}
            {...external}
            aria-label="Contact AELP"
            className="self-start text-[#0F1A2B] transition-colors hover:text-[#CB4B4B] md:self-end dark:text-foreground"
          >
            <Mail aria-hidden className="size-6" />
          </a>

          <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between md:pt-8">
            <div className="flex flex-col gap-3 text-sm">
              <p className="text-muted-foreground">
                © 2020–2026 American Economic Liberties Project
              </p>
              <p>Monopoly tracker built with Michigan Data Consulting</p>
            </div>
            <nav aria-label="Legal and contact">
              <ul className="flex flex-wrap gap-x-8 gap-y-4 md:justify-end lg:gap-x-12">
                {legalLinks.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} {...external} className={smallLinkClass}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
