import type { ReactNode } from "react";

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  description?: string;
  /** CSS colour used for the accent rule and eyebrow dot. */
  accent?: string;
  children?: ReactNode;
}

/** Shared interior-page header: particle field sits behind it, content above. */
export default function PageHero({ eyebrow, title, description, accent, children }: PageHeroProps) {
  return (
    <section
      className="relative pt-14 pb-12 md:pt-20 md:pb-16"
      style={accent ? { ["--accent-division" as string]: accent } : undefined}
    >
      <div className="page-shell animate-fade-up">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-5 text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.03em]">{title}</h1>
        {description && <p className="body-copy mt-5 max-w-prose">{description}</p>}
        {children}
      </div>
    </section>
  );
}
