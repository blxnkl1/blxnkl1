import { ReviewChip, StatusChip, TypeChip } from "@/components/ui/Chips";
import { getDivision } from "@/content/divisions";
import type { Project } from "@/content/types";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Locale } from "@/i18n/config";

interface ProjectCardProps {
  project: Project;
  locale: Locale;
  dict: Dictionary;
}

export default function ProjectCard({ project, locale, dict }: ProjectCardProps) {
  const division = getDivision(project.division);

  return (
    <article
      className="card flex h-full flex-col gap-4 p-5"
      style={{ ["--accent-division" as string]: `var(--div-${division.id})` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold leading-tight">{project.name}</h3>
          <p className="mt-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent-division)]" />
            {division.name}
          </p>
        </div>
        <span className="mono-label shrink-0">{division.index}</span>
      </div>

      <p className="text-[13px] leading-relaxed text-muted">{project.summary[locale]}</p>

      <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
        <StatusChip status={project.status} dict={dict} />
        <TypeChip type={project.type} dict={dict} />
        <ReviewChip review={project.review} dict={dict} />
      </div>
    </article>
  );
}
