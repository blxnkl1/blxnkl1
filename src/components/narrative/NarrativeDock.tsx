"use client";

import type { NarrativeContent } from "@/content/narrative";
import type { Locale } from "@/i18n/config";

interface NarrativeDockProps {
  locale: Locale;
  content: NarrativeContent;
  chapterIndex: number;
  chapterName: string;
  reduceMotion: boolean;
  onToggleMotion: () => void;
  barRef: React.RefObject<HTMLElement | null>;
  inert?: boolean;
}

export default function NarrativeDock({
  locale,
  content,
  chapterIndex,
  chapterName,
  reduceMotion,
  onToggleMotion,
  barRef,
  inert,
}: NarrativeDockProps) {
  const ui = content.ui;
  const motionLabel = reduceMotion ? ui.reduceMotionOn[locale] : ui.reduceMotionOff[locale];

  return (
    <div className="narrative-dock" inert={inert || undefined}>
      <div className="narrative-chapter" aria-live="polite">
        <b>{String(chapterIndex + 1).padStart(2, "0")}</b>
        <span>{chapterName}</span>
      </div>
      <div className="narrative-bar" aria-hidden="true">
        <i ref={barRef} />
      </div>
      <button
        type="button"
        className={`narrative-motion-btn ${reduceMotion ? "is-pressed" : ""}`}
        aria-pressed={reduceMotion}
        onClick={onToggleMotion}
        title={motionLabel}
      >
        {ui.reduceMotion[locale]}
      </button>
    </div>
  );
}
