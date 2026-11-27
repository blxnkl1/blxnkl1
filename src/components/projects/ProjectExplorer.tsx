"use client";

import { useMemo, useState } from "react";
import ProjectCard from "@/components/cards/ProjectCard";
import { divisions } from "@/content/divisions";
import type { DivisionId, Project, ProjectStatus, ProjectType } from "@/content/types";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fill, formatCount } from "@/i18n/text";
import type { Locale } from "@/i18n/config";

const statusOrder: ProjectStatus[] = ["research", "in-development", "beta", "released", "paused", "archived"];
const typeOrder: ProjectType[] = ["product", "research", "development", "tool"];

type FilterKey = "division" | "status" | "type";

interface FilterState {
  division: DivisionId | "all";
  status: ProjectStatus | "all";
  type: ProjectType | "all";
}

interface ProjectExplorerProps {
  entries: Project[];
  locale: Locale;
  dict: Dictionary;
}

export default function ProjectExplorer({ entries, locale, dict }: ProjectExplorerProps) {
  const [filters, setFilters] = useState<FilterState>({ division: "all", status: "all", type: "all" });

  const filtered = useMemo(
    () =>
      entries.filter(
        (entry) =>
          (filters.division === "all" || entry.division === filters.division) &&
          (filters.status === "all" || entry.status === filters.status) &&
          (filters.type === "all" || entry.type === filters.type),
      ),
    [entries, filters],
  );

  const hasFilters = filters.division !== "all" || filters.status !== "all" || filters.type !== "all";

  const setFilter = (key: FilterKey, value: FilterState[FilterKey]) =>
    setFilters((current) => ({ ...current, [key]: value }));

  const group = (
    label: string,
    key: FilterKey,
    options: { value: string; label: string; dot?: string }[],
  ) => (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={label}>
      <span className="mono-label me-1 min-w-16">{label}</span>
      <button
        type="button"
        className="filter-chip"
        aria-pressed={filters[key] === "all"}
        onClick={() => setFilter(key, "all")}
      >
        {dict.labels.all}
      </button>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="filter-chip"
          aria-pressed={filters[key] === option.value}
          onClick={() => setFilter(key, option.value as FilterState[FilterKey])}
        >
          {option.dot && (
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ background: option.dot }} />
          )}
          {option.label}
        </button>
      ))}
    </div>
  );

  return (
    <div>
      <div className="surface-panel p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="font-mono text-[10px] uppercase tracking-[0.22em] text-faint">{dict.labels.filters}</h3>
          {hasFilters && (
            <button
              type="button"
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-primary underline-offset-4 hover:underline"
              onClick={() => setFilters({ division: "all", status: "all", type: "all" })}
            >
              {dict.labels.clearFilters}
            </button>
          )}
        </div>

        <div className="mt-5 space-y-3">
          {group(
            dict.labels.division,
            "division",
            divisions.map((division) => ({
              value: division.id,
              label: division.name,
              dot: `var(--div-${division.id})`,
            })),
          )}
          {group(
            dict.labels.status,
            "status",
            statusOrder.map((status) => ({ value: status, label: dict.statuses[status] })),
          )}
          {group(
            dict.labels.type,
            "type",
            typeOrder.map((type) => ({ value: type, label: dict.types[type] })),
          )}
        </div>
      </div>

      <p aria-live="polite" className="mt-6 font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
        {fill(dict.labels.results, {
          shown: formatCount(filtered.length, locale),
          total: formatCount(entries.length, locale),
        })}
      </p>

      {filtered.length === 0 ? (
        <div className="surface-panel mt-4 p-10 text-center">
          <p className="text-sm text-muted">{dict.projectsPage.empty}</p>
        </div>
      ) : (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard key={project.slug} project={project} locale={locale} dict={dict} />
          ))}
        </div>
      )}
    </div>
  );
}
