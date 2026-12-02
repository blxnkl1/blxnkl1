import Link from "next/link";
import Image from "next/image";
import { divisions } from "@/content/divisions";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";

interface SiteFooterProps {
  locale: Locale;
  dict: Dictionary;
}

const connectLinks = [
  { key: "github", label: "GitHub", href: "https://github.com/blxnkl1", external: true },
  { key: "linkedin", label: "LinkedIn", href: "https://linkedin.com/company/blxnkl1", external: true },
  { key: "instagram", label: "Instagram", href: "https://instagram.com/blxnkl1", external: true },
  { key: "telegram", label: "Telegram", href: "https://t.me/blxnkl1", external: true },
  { key: "reddit", label: "Reddit", href: "https://www.reddit.com/user/blxnkl1/", external: true },
  { key: "email", label: "Email", href: "mailto:blxnkl1@proton.me", external: false },
] as const;

type ConnectKey = (typeof connectLinks)[number]["key"];

/** Flip to true once the four division pages are ready for public navigation. */
const divisionsAvailable = false;

/** A nav landmark is only meaningful while the entries are real links. */
const DivisionsGroup = divisionsAvailable ? "nav" : "div";

function ConnectIcon({ name }: { name: ConnectKey }) {
  const common = {
    viewBox: "0 0 24 24",
    className: "h-[18px] w-[18px]",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (name) {
    case "github":
      return (
        <svg {...common}>
          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
          <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...common}>
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    case "instagram":
      return (
        <svg {...common}>
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      );
    case "telegram":
      return (
        <svg {...common}>
          <path d="m22 2-7 20-4-9-9-4Z" />
          <path d="M22 2 11 13" />
        </svg>
      );
    case "reddit":
      return (
        <svg {...common}>
          <circle cx="12" cy="13" r="7" />
          <path d="M12 6V3" />
          <path d="m8.5 4.5 3.5-1.5 1 3" />
          <circle cx="9" cy="13" r="0.75" fill="currentColor" stroke="none" />
          <circle cx="15" cy="13" r="0.75" fill="currentColor" stroke="none" />
          <path d="M9 16c1.5 1.5 4.5 1.5 6 0" />
        </svg>
      );
    case "email":
      return (
        <svg {...common}>
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      );
  }
}

export default function SiteFooter({ locale, dict }: SiteFooterProps) {
  const year = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US", {
    useGrouping: false,
  }).format(new Date().getFullYear());

  return (
    <footer id="site-footer" className="relative border-t border-line bg-bg">
      <div className="page-shell flex flex-col items-center gap-10 py-12 text-center md:flex-row md:items-start md:justify-center md:gap-8 md:py-14 lg:gap-16">
        <div className="flex max-w-sm flex-col items-center">
          <Link href={localeHref(locale, "/")} className="inline-flex items-center gap-3 text-fg">
            <Image
              src="/brand/blxnkl1.webp"
              alt=""
              width={256}
              height={256}
              className="brand-logo h-9 w-9 object-contain"
            />
            <span className="flex flex-col leading-none">
              <span className="text-lg font-semibold">blxnkl1</span>
              <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.28em] text-faint">
                Blank the First
              </span>
            </span>
          </Link>
          <p className="mx-auto mt-5 max-w-sm text-sm leading-relaxed text-muted">{dict.footer.blurb}</p>
        </div>

        <DivisionsGroup
          aria-labelledby="footer-divisions"
          className="flex flex-col items-center md:min-w-[10rem]"
        >
          <h2 id="footer-divisions" className="font-mono text-[10px] uppercase tracking-[0.22em] text-faint">
            {dict.nav.divisions}
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 md:grid-cols-1">
            {divisions.map((division) => {
              const label = (
                <>
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 flex-none rounded-full"
                    style={{ backgroundColor: `var(--div-${division.id})` }}
                  />
                  {division.name}
                </>
              );

              return (
                <li key={division.id}>
                  {divisionsAvailable ? (
                    <Link
                      href={localeHref(locale, division.path)}
                      className="inline-flex min-h-9 items-center gap-2 text-sm text-muted transition-colors hover:text-fg focus-visible:text-fg"
                    >
                      {label}
                    </Link>
                  ) : (
                    <span className="inline-flex min-h-9 items-center gap-2 text-sm text-muted">
                      {label}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </DivisionsGroup>

        <nav aria-labelledby="footer-connect" className="flex flex-col items-center lg:min-w-[19rem]">
          <h2 id="footer-connect" className="font-mono text-[10px] uppercase tracking-[0.22em] text-faint">
            {dict.footer.connectTitle}
          </h2>
          <ul className="mt-4 flex flex-wrap justify-center gap-1.5">
            {connectLinks.map((link) => {
              const label =
                link.key === "email"
                  ? `${dict.footer.emailLabel} blxnkl1`
                  : `${link.label} (${dict.a11y.external})`;

              return (
                <li key={link.key}>
                  <a
                    href={link.href}
                    {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    aria-label={label}
                    title={link.key === "email" ? `${dict.footer.emailLabel} blxnkl1` : link.label}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[var(--social)] transition-colors hover:bg-elevated hover:text-secondary focus-visible:bg-elevated focus-visible:text-secondary"
                  >
                    <ConnectIcon name={link.key} />
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="page-shell flex flex-col items-center gap-4 border-t border-line py-5 text-center text-[11px] text-faint sm:flex-row sm:justify-center sm:gap-8">
        <p>{dict.footer.rights.replace("{year}", year)}</p>
        <a
          href="#top"
          className="group inline-flex items-center gap-2 transition-colors hover:text-primary"
        >
          {dict.footer.backToTop}
          <svg
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 motion-reduce:transform-none"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 19V5m0 0-6 6m6-6 6 6" />
          </svg>
        </a>
      </div>
    </footer>
  );
}
