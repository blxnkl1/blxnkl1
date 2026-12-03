import { Fragment, type CSSProperties } from "react";
import type { DeckItem, NarrativeContent } from "@/content/narrative";
import { DIVISION_ACCENTS, DIVISION_ACCENTS_LIGHT, DIVISION_PALETTES } from "@/content/narrative";
import type { Locale } from "@/i18n/config";

const LIGHT_ACCENTS: Record<string, string> = {
  // Project cards keep the approved brand accents.
  [DIVISION_ACCENTS.apps]: DIVISION_ACCENTS_LIGHT.apps,
  [DIVISION_ACCENTS.labs]: DIVISION_ACCENTS_LIGHT.labs,
  [DIVISION_ACCENTS.games]: DIVISION_ACCENTS_LIGHT.games,
  [DIVISION_ACCENTS.sec]: DIVISION_ACCENTS_LIGHT.sec,
  // Division cards use the palette sampled from their logo artwork.
  [DIVISION_PALETTES.apps.primary]: DIVISION_PALETTES.apps.primaryLight,
  [DIVISION_PALETTES.labs.primary]: DIVISION_PALETTES.labs.primaryLight,
  [DIVISION_PALETTES.games.primary]: DIVISION_PALETTES.games.primaryLight,
  [DIVISION_PALETTES.sec.primary]: DIVISION_PALETTES.sec.primaryLight,
};

function itemAccent(item: DeckItem, theme: "dark" | "light"): string {
  return theme === "light" ? (LIGHT_ACCENTS[item.color] ?? item.color) : item.color;
}

interface NarrativeSectionsProps {
  locale: Locale;
  content: NarrativeContent;
  theme: "dark" | "light";
  activePhilosophy: number;
  activeDivision: number;
  activeProject: number;
  philosophyRailRef: React.RefObject<HTMLElement | null>;
  divisionTitleRef: React.RefObject<HTMLElement | null>;
  divisionCaptionRef: React.RefObject<HTMLElement | null>;
  divisionDotsRef: React.RefObject<HTMLElement | null>;
  projectTitleRef: React.RefObject<HTMLElement | null>;
  projectCaptionRef: React.RefObject<HTMLElement | null>;
  projectDotsRef: React.RefObject<HTMLElement | null>;
  finaleInnerRef: React.RefObject<HTMLElement | null>;
  finaleCueRef: React.RefObject<HTMLElement | null>;
}

function DeckStage({
  id,
  content,
  locale,
  theme,
  items,
  active,
  titleRef,
  captionRef,
  dotsRef,
  captionLabel,
}: {
  id: string;
  content: NarrativeContent;
  locale: Locale;
  theme: "dark" | "light";
  items: DeckItem[];
  active: number;
  titleRef: React.RefObject<HTMLElement | null>;
  captionRef: React.RefObject<HTMLElement | null>;
  dotsRef: React.RefObject<HTMLElement | null>;
  captionLabel: string;
}) {
  const item = items[active] ?? items[0];
  const accent = itemAccent(item, theme);
  const deck = id === "divisions" ? content.divisions : content.projects;

  return (
    <div
      className="narrative-stage"
      data-narrative-stage=""
      style={{ ["--n-accent" as string]: accent } as CSSProperties}
    >
      <h2 ref={titleRef as React.RefObject<HTMLHeadingElement>} className="narrative-deck-title">
        {deck.titleLines[locale].map((line) => (
          <span key={line} className="narrative-deck-line">
            {line}
          </span>
        ))}
      </h2>

      <div
        ref={captionRef as React.RefObject<HTMLDivElement>}
        className="narrative-caption"
        aria-live="polite"
        style={{ ["--n-accent" as string]: accent } as CSSProperties}
      >
        <div className="narrative-caption-inner" key={item.id}>
          <div className="narrative-caption-tag">{item.tag[locale]}</div>
          <h3>{item.name}</h3>
          <p>{item.description[locale]}</p>
        </div>
      </div>

      <div ref={dotsRef as React.RefObject<HTMLDivElement>} className="narrative-dots" aria-hidden="true">
        {items.map((entry, index) => (
          <i key={entry.id} className={index === active ? "is-on" : undefined} />
        ))}
      </div>

      <ul className="sr-only">
        {items.map((entry) => (
          <li key={entry.id}>
            {entry.name}: {entry.tag[locale]}. {entry.description[locale]}
          </li>
        ))}
      </ul>

      <p className="sr-only">{captionLabel}</p>
    </div>
  );
}

export default function NarrativeSections({
  locale,
  content,
  theme,
  activePhilosophy,
  activeDivision,
  activeProject,
  philosophyRailRef,
  divisionTitleRef,
  divisionCaptionRef,
  divisionDotsRef,
  projectTitleRef,
  projectCaptionRef,
  projectDotsRef,
  finaleInnerRef,
  finaleCueRef,
}: NarrativeSectionsProps) {
  const { intro, philosophy, divisions, projects, research, about, updates, finale } = content;
  const bracketStyle = { ["--n-accent" as string]: theme === "light" ? "#087A49" : "#42E69A" } as CSSProperties;

  return (
    <>
      <section id="intro" className="narrative-section narrative-intro" data-chapter="introduction">
        <div className="narrative-hero">
          <h1 className="narrative-hero-title" data-reveal style={{ ["--i" as string]: 0 }}>
            {intro.titleBefore[locale].split("\n").map((line, index, lines) => (
              <Fragment key={`${line}-${index}`}>
                {line}
                {index < lines.length - 1 ? <br /> : " "}
              </Fragment>
            ))}
            <span className="narrative-bracket-word" style={bracketStyle}>
              <span aria-hidden="true">[</span>
              {intro.titleWord[locale]}
              <span aria-hidden="true">]</span>
            </span>
            {intro.titleAfter[locale]}
          </h1>
          <p className="narrative-hero-copy" data-reveal style={{ ["--i" as string]: 1 }}>
            {intro.description[locale]}
          </p>
        </div>
      </section>

      <section id="philosophy" className="narrative-section narrative-pin narrative-philosophy">
        <div className="narrative-stage" data-narrative-stage="">
          <div className="narrative-philosophy-inner">
            <div className="narrative-rail" aria-hidden="true">
              <i ref={philosophyRailRef as React.RefObject<HTMLElement>} />
            </div>
            <div className="narrative-principles">
              {philosophy.principles.map((principle, index) => (
                <div
                  key={principle.title.en}
                  className={`narrative-principle ${index === activePhilosophy ? "is-on" : ""}`}
                >
                  <h3>{principle.title[locale]}</h3>
                  <p>{principle.body[locale]}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section id="divisions" className="narrative-section narrative-pin" style={{ height: "520svh" }}>
        <DeckStage
          id="divisions"
          content={content}
          locale={locale}
          theme={theme}
          items={divisions.items}
          active={activeDivision}
          titleRef={divisionTitleRef}
          captionRef={divisionCaptionRef}
          dotsRef={divisionDotsRef}
          captionLabel={`${content.chapters[2].name[locale]}`}
        />
      </section>
      <section id="projects" className="narrative-section narrative-pin" style={{ height: "520svh" }}>
        <DeckStage
          id="projects"
          content={content}
          locale={locale}
          theme={theme}
          items={projects.items}
          active={activeProject}
          titleRef={projectTitleRef}
          captionRef={projectCaptionRef}
          dotsRef={projectDotsRef}
          captionLabel={`${content.chapters[3].name[locale]}`}
        />
      </section>
      {/* `data-narrative-surface`: Research's glass panel is the section's own
          background, so its rounded upper edge is a visual boundary measured
          independently of the nominal section coordinate. */}
      <section id="research" className="narrative-panel narrative-research" data-narrative-surface="">
        <div className="narrative-panel-inner">
          <h2 className="narrative-panel-title">{research.title[locale]}</h2>
          <ul className="narrative-panel-cards">
            {research.items.map((project) => (
              <li key={project.name} className="narrative-panel-card narrative-research-card">
                <div className="narrative-research-head">
                  <h3>{project.name}</h3>
                  <span className="narrative-panel-meta">{project.division[locale]}</span>
                </div>
                <p>{project.description[locale]}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="about" className="narrative-panel narrative-about">
        <div className="narrative-panel-inner">
          <h2 className="narrative-panel-title">{about.title[locale]}</h2>
          <div className="narrative-panel-cards">
            <p className="narrative-panel-card narrative-about-intro">{about.statement[locale]}</p>
            <div className="narrative-panel-card">
              <h3>{about.missionTitle[locale]}</h3>
              <p>{about.mission[locale]}</p>
            </div>
            <div className="narrative-panel-card">
              <h3>{about.directionTitle[locale]}</h3>
              <p>{about.direction[locale]}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="updates" className="narrative-updates">
        <div className="narrative-updates-inner">
          <h2 className="narrative-panel-title">{updates.title[locale]}</h2>
          <ul className="narrative-update-list">
            {updates.items.map((entry) => (
              <li key={entry.id} className={`narrative-update-item is-${entry.state}`}>
                <h3 className="narrative-update-name">{entry.name}</h3>
                <p className="narrative-update-detail">
                  {entry.state === "done" && (
                    <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                      <path d="M1.6 6.4 4.4 9.2 10.4 3.2" />
                    </svg>
                  )}
                  {entry.detail[locale]}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="finale" className="narrative-section narrative-pin" style={{ height: "230svh" }}>
        <div className="narrative-stage" data-narrative-stage="">
          <div ref={finaleInnerRef as React.RefObject<HTMLDivElement>} className="narrative-finale-inner">
            <h2>{finale.title[locale]}</h2>
          </div>
          {/* Section 08's own closing cue, inside the stage so it belongs to the
              section rather than to the footer. Decorative: no link, no tab
              stop, no pointer target. Its opacity is scroll-driven from the
              measured Section 08 progress. */}
          <div ref={finaleCueRef as React.RefObject<HTMLDivElement>} className="finale-continue" aria-hidden="true">
            <span className="finale-continue-text">
              <span className="finale-continue-bracket">[</span>
              <span>{content.ui.continueCue[locale]}</span>
              <span className="finale-continue-bracket">]</span>
            </span>
            <span className="finale-continue-arrow">
              <svg viewBox="0 0 24 24" focusable="false">
                <path d="M12 4v14m0 0-5.5-5.5M12 18l5.5-5.5" />
              </svg>
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
