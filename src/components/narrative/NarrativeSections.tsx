import type { CSSProperties } from "react";
import type { DeckItem, NarrativeContent } from "@/content/narrative";
import { DIVISION_ACCENTS_LIGHT } from "@/content/narrative";
import type { Locale } from "@/i18n/config";

const LIGHT_ACCENTS: Record<string, string> = {
  "#42E69A": DIVISION_ACCENTS_LIGHT.apps,
  "#3D8BFF": DIVISION_ACCENTS_LIGHT.labs,
  "#9B6CFF": DIVISION_ACCENTS_LIGHT.games,
  "#FFA21F": DIVISION_ACCENTS_LIGHT.sec,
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
    <div className="narrative-stage" style={{ ["--n-accent" as string]: accent } as CSSProperties}>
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
}: NarrativeSectionsProps) {
  const { intro, philosophy, divisions, projects, research, about, updates, finale } = content;
  const bracketStyle = { ["--n-accent" as string]: theme === "light" ? "#087A49" : "#42E69A" } as CSSProperties;

  return (
    <>
      <section id="intro" className="narrative-section narrative-intro" data-chapter="introduction">
        <div className="narrative-hero">
          <h1 className="narrative-hero-title" data-reveal style={{ ["--i" as string]: 0 }}>
            {intro.titleBefore[locale]}{" "}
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
        <div className="narrative-cue" data-reveal style={{ ["--i" as string]: 2 }}>
          {intro.scrollHint[locale]}
        </div>
      </section>

      <section id="philosophy" className="narrative-section narrative-pin narrative-philosophy" style={{ height: "420svh" }}>
        <div className="narrative-stage">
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

      <section id="research" className="narrative-panel narrative-research">
        <div className="narrative-panel-inner">
          <h2 className="narrative-panel-title">{research.title[locale]}</h2>
          <p className="narrative-lead">{research.lead[locale]}</p>
          <div className="narrative-research-rows">
            {research.topics.map((topic) => (
              <div key={topic.title.en} className="narrative-research-row">
                <h3>{topic.title[locale]}</h3>
                <p>{topic.body[locale]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="narrative-panel narrative-about">
        <div className="narrative-panel-inner">
          <h2 className="narrative-panel-title">{about.title[locale]}</h2>
          <div className="narrative-about-grid">
            <p className="narrative-about-big">{about.statement[locale]}</p>
            <div className="narrative-about-col">
              <div className="narrative-about-card">
                <h3>{about.missionTitle[locale]}</h3>
                <p>{about.mission[locale]}</p>
              </div>
              <div className="narrative-about-card">
                <h3>{about.directionTitle[locale]}</h3>
                <p>{about.direction[locale]}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="updates" className="narrative-updates">
        <div className="narrative-updates-inner">
          <h2 className="narrative-panel-title">{updates.title[locale]}</h2>
          <ul className="narrative-update-list">
            {updates.items.map((entry) => (
              <li key={entry.id} className={entry.kind === "next" ? "is-next" : undefined}>
                <span>{entry.label[locale]}</span>
                <p>{entry.text[locale]}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="finale" className="narrative-section narrative-pin" style={{ height: "230svh" }}>
        <div className="narrative-stage">
          <div ref={finaleInnerRef as React.RefObject<HTMLDivElement>} className="narrative-finale-inner">
            <h2>{finale.title[locale]}</h2>
            <ul className="narrative-finale-links">
              {divisions.items.map((division) => (
                <li key={division.id} style={{ ["--n-accent" as string]: itemAccent(division, theme) } as CSSProperties}>
                  <span aria-hidden="true" />
                  {division.name}
                </li>
              ))}
            </ul>
            <small>{finale.copyright[locale]}</small>
          </div>
        </div>
      </section>
    </>
  );
}
