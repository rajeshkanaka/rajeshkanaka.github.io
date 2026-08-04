const nav = [
  { href: "#work", label: "Work" },
  { href: "#experience", label: "Experience" },
  { href: "#contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="container-prose pt-10 sm:pt-14">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <a href="/" className="font-serif text-2xl sm:text-[1.75rem] font-semibold tracking-tight">
          Rajesh Pandhare
        </a>
        <nav className="flex items-baseline gap-5 font-sans text-[0.8125rem] text-muted-foreground">
          {nav.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-foreground transition-colors">
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="container-prose mt-24 pb-14">
      <div className="border-t border-border pt-8 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 font-sans text-[0.8125rem] text-muted-foreground">
        <p>© {new Date().getFullYear()} Rajesh Pandhare · Pune, India</p>
        <div className="flex items-baseline gap-5">
          <a
            href="mailto:pandharerajesh@gmail.com"
            className="hover:text-foreground transition-colors"
          >
            Email
          </a>
          <a
            href="https://www.linkedin.com/in/rajeshpandhare/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            LinkedIn
          </a>
          <a
            href="https://github.com/rajeshkanaka"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            GitHub
          </a>
          <a
            href="https://x.com/raje1711"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            X
          </a>
        </div>
      </div>
    </footer>
  );
}
