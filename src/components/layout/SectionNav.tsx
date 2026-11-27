"use client";

import { useMemo } from "react";
import { useActiveSection } from "@/components/layout/useActiveSection";

export interface SectionNavItem {
  id: string;
  label: string;
}

/**
 * In-page section navigation. It is deliberately separate from the global
 * navigation in the header: the header marks the current *page*, this bar marks
 * the section actually in view. Both can therefore be correct at the same time,
 * and the header never claims "Products" while the visitor is still on "/".
 */
export default function SectionNav({ items, label }: { items: SectionNavItem[]; label: string }) {
  const ids = useMemo(() => items.map((item) => item.id), [items]);
  const active = useActiveSection(ids);

  if (items.length === 0) return null;

  return (
    <div className="section-nav">
      <nav aria-label={label} className="page-shell no-scrollbar flex items-center gap-1 overflow-x-auto py-2">
        <span className="mono-label me-3 shrink-0">{label}</span>
        {items.map((item) => {
          const current = active === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={current ? "location" : undefined}
              className={`section-nav-link ${current ? "is-active" : ""}`}
            >
              <span aria-hidden="true" className="section-nav-dot" />
              {item.label}
            </a>
          );
        })}
      </nav>
    </div>
  );
}
