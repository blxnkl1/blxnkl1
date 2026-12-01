"use client";

import { useEffect, useRef } from "react";
import type { ChapterId, NarrativeContent } from "@/content/narrative";
import type { Locale } from "@/i18n/config";

interface NarrativeMenuProps {
  open: boolean;
  locale: Locale;
  content: NarrativeContent;
  onSelect: (id: ChapterId) => void;
}

export default function NarrativeMenu({ open, locale, content, onSelect }: NarrativeMenuProps) {
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const ui = content.ui;
  // The finale is reached by scrolling through the story, not from the menu —
  // matching the prototype's seven-entry list.
  const entries = content.chapters.slice(0, 7);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => firstLinkRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);

  return (
    <nav
      id="narrative-menu"
      className={`narrative-menu ${open ? "is-open" : ""}`}
      aria-label={ui.menuLabel[locale]}
      aria-hidden={!open}
      inert={open ? undefined : true}
    >
      <div className="narrative-menu-backdrop" aria-hidden="true" />
      <div className="narrative-menu-body">
        <p className="narrative-menu-eyebrow">{ui.chaptersLabel[locale]}</p>
        <div className="narrative-menu-list">
          {entries.map((chapter, index) => (
            <a
              key={chapter.id}
              ref={index === 0 ? firstLinkRef : undefined}
              href={`#${chapter.id}`}
              onClick={(event) => {
                event.preventDefault();
                onSelect(chapter.id);
              }}
            >
              <span className="narrative-menu-index">{String(index + 1).padStart(2, "0")}</span>
              {chapter.name[locale]}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
