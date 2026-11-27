import type { ProjectStatus, ProjectType, ReviewState } from "@/content/types";
import type { Dictionary } from "@/i18n/dictionaries/en";

export function StatusChip({ status, dict }: { status: ProjectStatus; dict: Dictionary }) {
  return (
    <span className="chip">
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {dict.statuses[status]}
    </span>
  );
}

export function TypeChip({ type, dict }: { type: ProjectType; dict: Dictionary }) {
  return <span className="chip">{dict.types[type]}</span>;
}

export function ReviewChip({ review, dict }: { review: ReviewState; dict: Dictionary }) {
  if (review === "verified") return null;
  return (
    <span
      className="chip border-dashed"
      title={dict.labels.draftTitle}
    >
      <span aria-hidden="true">○</span>
      {dict.labels.draft}
    </span>
  );
}