const links = [
  { label: "About AELP", href: "https://www.economicliberties.us/about/" },
  { label: "Learn more", href: "https://www.economicliberties.us/learn/" },
  { label: "Contribute", href: "https://secure.actblue.com/donate/aelp?source=website", highlight: true },
];

export function SiteFooter() {
  return (
    <footer className="w-full">
      <div className="grid md:grid-cols-[1.6fr_1fr]">
        <nav aria-label="American Economic Liberties Project" className="bg-navy px-8 py-10 md:px-12">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center justify-between border-t border-white/20 py-5 font-display text-xl font-black uppercase last:border-b hover:opacity-80 ${
                l.highlight ? "text-brand" : "text-white"
              }`}
            >
              {l.label}
              <span className="text-2xl font-medium text-brand" aria-hidden="true">→</span>
            </a>
          ))}
        </nav>

        <a
          href="https://www.economicliberties.us/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="American Economic Liberties Project home"
          className="flex items-center justify-center bg-brand p-10 transition-opacity hover:opacity-90"
        >
          <span className="pl-[0.32em] text-center text-lg font-bold uppercase leading-[1.7] tracking-[0.32em] text-white">
            American
            <br />
            Economic
            <br />
            Liberties
            <br />
            Project
          </span>
        </a>
      </div>
    </footer>
  );
}