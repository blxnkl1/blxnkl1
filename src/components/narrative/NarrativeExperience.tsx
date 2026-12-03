"use client";

/* eslint-disable react-hooks/set-state-in-effect */

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChapterId, NarrativeContent } from "@/content/narrative";
import type { Locale } from "@/i18n/config";
import { useResolvedTheme } from "@/components/system/useResolvedTheme";
import { THEME_STORAGE_KEY } from "@/lib/theme";
import { clamp, smoothstep } from "./math";
import NarrativeDock from "./NarrativeDock";
import NarrativeHeader from "./NarrativeHeader";
import NarrativeLoader from "./NarrativeLoader";
import NarrativeMenu from "./NarrativeMenu";
import NarrativeScene from "./NarrativeScene";
import NarrativeSections from "./NarrativeSections";
import { createNarrativeProgress, isMobileViewport } from "./scroll";
import {
  activeSectionIndex,
  measureSectionGeometry,
  sectionArrival,
  sectionProgress,
  type SectionGeometrySnapshot,
} from "./sectionGeometry";
import { useCinematicSectionTransitions } from "@/components/narrative/transition/useCinematicSectionTransitions";
import { CINEMATIC_TRANSITIONS } from "@/components/narrative/transition/transitions";

const MOTION_STORAGE_KEY = "blxnkl1-reduce-motion";
const SECTION_IDS: ChapterId[] = [
  "intro",
  "philosophy",
  "divisions",
  "projects",
  "research",
  "about",
  "updates",
  "finale",
];

interface NarrativeExperienceProps {
  locale: Locale;
  content: NarrativeContent;
}

export default function NarrativeExperience({ locale, content }: NarrativeExperienceProps) {
  const theme = useResolvedTheme();
  const progressRef = useRef(createNarrativeProgress());

  const [reduceMotion, setReduceMotion] = useState(false);
  const [ready, setReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  /**
   * True while a menu selection is smooth-scrolling to its chapter. Boundary
   * detection is paused for that window: a deliberate jump across sections is
   * not a boundary entry and must not be arrested or converted into a
   * cinematic transition midway.
   */
  const [navigating, setNavigating] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [activePhilosophy, setActivePhilosophy] = useState(-1);
  const [activeDivision, setActiveDivision] = useState(0);
  const [activeProject, setActiveProject] = useState(0);
  const [sceneActive, setSceneActive] = useState(true);
  const [sceneReady, setSceneReady] = useState(false);
  const [footerInView, setFooterInView] = useState(false);

  const barRef = useRef<HTMLElement>(null);
  const philosophyRailRef = useRef<HTMLElement>(null);
  const divisionTitleRef = useRef<HTMLElement>(null);
  const divisionCaptionRef = useRef<HTMLElement>(null);
  const divisionDotsRef = useRef<HTMLElement>(null);
  const projectTitleRef = useRef<HTMLElement>(null);
  const projectCaptionRef = useRef<HTMLElement>(null);
  const projectDotsRef = useRef<HTMLElement>(null);
  const finaleInnerRef = useRef<HTMLElement>(null);
  const finaleCueRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const chapterRef = useRef(0);
  /** Mobile: section indicator is gated on the transition state machine. */
  const transitioningRef = useRef(false);
  /** Recompute chapter after a transition ends (set by the scroll effect). */
  const chapterRecomputeRef = useRef<(() => void) | null>(null);
  const philosophyRef = useRef(-1);
  const divisionRef = useRef(0);
  const projectRef = useRef(0);
  const reduceRef = useRef(false);
  const footerInViewRef = useRef(false);
  const footerTopRef = useRef<number | null>(null);
  /**
   * Shared section geometry (same model the transition boundaries use). One
   * measurement pass per update; progress and boundaries can never diverge.
   */
  const geometryRef = useRef<SectionGeometrySnapshot | null>(null);

  /** Read the saved motion preference, or fall back to the system setting. */
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(MOTION_STORAGE_KEY);
    } catch {
      stored = null;
    }
    setReduceMotion(stored === "true" || (stored === null && media.matches));

    const onChange = (event: MediaQueryListEvent) => {
      try {
        if (window.localStorage.getItem(MOTION_STORAGE_KEY) !== null) return;
      } catch {
        // Ignore storage errors and honour the system preference.
      }
      setReduceMotion(event.matches);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    reduceRef.current = reduceMotion;
    progressRef.current.reducedMotion = reduceMotion;
  }, [reduceMotion]);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleLoaderDone = useCallback(() => {
    progressRef.current.readyAt = performance.now();
    setReady(true);
  }, []);

  /** Scroll measurement + rAF loop. Imperative DOM writes keep 60fps without
   * re-rendering the whole narrative on every scroll frame. */
  useEffect(() => {
    let frame = 0;

    const measure = () => {
      geometryRef.current = measureSectionGeometry(SECTION_IDS, { order: SECTION_IDS });
      // The footer sits outside this component, so its boundary is measured
      // directly. It marks the end of the narrative chrome's scroll lifecycle.
      const footer = document.getElementById("site-footer");
      footerTopRef.current = footer ? footer.getBoundingClientRect().top + window.scrollY : null;
    };

    const progressOf = (id: string, scrollY: number, viewport: number) => {
      const section = geometryRef.current?.byId.get(id);
      return section ? sectionProgress(section, scrollY, viewport) : 0;
    };

    const arrivalOf = (id: string, scrollY: number, viewport: number) => {
      const section = geometryRef.current?.byId.get(id);
      return section ? sectionArrival(section, scrollY, viewport) : 0;
    };

    const update = () => {
      frame = 0;
      const viewport = window.innerHeight;
      const scrollY = window.scrollY;
      const progress = progressRef.current;

      progress.viewportHeight = viewport;
      progress.scrollY = scrollY;
      progress.philosophy = progressOf("philosophy", scrollY, viewport);
      progress.divisions = progressOf("divisions", scrollY, viewport);
      progress.projects = progressOf("projects", scrollY, viewport);
      progress.divisionsArrival = arrivalOf("divisions", scrollY, viewport);
      progress.finaleArrival = arrivalOf("finale", scrollY, viewport);
      progress.reducedMotion = reduceRef.current;

      // Chapter — the same midpoint rule as the transition lifecycle's
      // completion check, from the same measured snapshot.
      const sections = geometryRef.current?.sections ?? [];
      const current = sections.length > 0 ? activeSectionIndex(sections, scrollY, viewport) : 0;
      if (current !== chapterRef.current && !(isMobileViewport() && transitioningRef.current)) {
        // Mobile: advance the section indicator in sync with the transition
        // state machine; never advance independently while TRANSITIONING.
        chapterRef.current = current;
        setChapter(current);
      }

      // Philosophy rail + active principle
      const philosophy = progress.philosophy;
      const philosophyIndex = philosophy > 0.002 ? Math.min(3, Math.floor(philosophy * 4)) : -1;
      if (philosophyIndex !== philosophyRef.current) {
        philosophyRef.current = philosophyIndex;
        setActivePhilosophy(philosophyIndex);
      }
      if (philosophyRailRef.current) {
        philosophyRailRef.current.style.height = `${clamp(philosophy) * 100}%`;
      }

      // Divisions deck UI
      const divisionProgress = progress.divisions;
      const divisionFan = smoothstep(0.16, 0.4, divisionProgress);
      const divisionFocus = clamp((divisionProgress - 0.4) / 0.5) * (content.divisions.items.length - 1);
      const divisionActive = divisionFan > 0.9 ? clamp(Math.round(divisionFocus), 0, content.divisions.items.length - 1) : 0;
      if (divisionActive !== divisionRef.current) {
        divisionRef.current = divisionActive;
        setActiveDivision(divisionActive);
      }
      if (divisionTitleRef.current) {
        const opacity = smoothstep(0.04, 0.14, divisionProgress) * (1 - smoothstep(0.14, 0.34, divisionProgress));
        divisionTitleRef.current.style.opacity = String(opacity);
        divisionTitleRef.current.style.transform = `translateY(${(1 - smoothstep(0, 0.14, divisionProgress)) * 30}px)`;
      }
      const divisionCaptionOpacity =
        smoothstep(0.34, 0.46, divisionProgress) * (1 - smoothstep(0.9, 0.97, divisionProgress));
      if (divisionCaptionRef.current) divisionCaptionRef.current.style.opacity = String(divisionCaptionOpacity);
      if (divisionDotsRef.current) divisionDotsRef.current.style.opacity = String(divisionCaptionOpacity);

      // Projects deck UI
      const projectProgress = progress.projects;
      const projectFan = smoothstep(0.16, 0.4, projectProgress);
      const projectFocus = clamp((projectProgress - 0.4) / 0.5) * (content.projects.items.length - 1);
      const projectActive = projectFan > 0.9 ? clamp(Math.round(projectFocus), 0, content.projects.items.length - 1) : 0;
      if (projectActive !== projectRef.current) {
        projectRef.current = projectActive;
        setActiveProject(projectActive);
      }
      if (projectTitleRef.current) {
        const opacity = smoothstep(0.04, 0.14, projectProgress) * (1 - smoothstep(0.14, 0.34, projectProgress));
        projectTitleRef.current.style.opacity = String(opacity);
        projectTitleRef.current.style.transform = `translateY(${(1 - smoothstep(0, 0.14, projectProgress)) * 30}px)`;
      }
      const projectCaptionOpacity =
        smoothstep(0.34, 0.46, projectProgress) * (1 - smoothstep(0.9, 0.97, projectProgress));
      if (projectCaptionRef.current) projectCaptionRef.current.style.opacity = String(projectCaptionOpacity);
      if (projectDotsRef.current) projectDotsRef.current.style.opacity = String(projectCaptionOpacity);

      // The footer boundary is measured once per update; it is both the end of
      // the narrative chrome and the point where the finale copy must yield.
      const footerTop = footerTopRef.current;
      const footerVisible = footerTop !== null && scrollY + viewport >= footerTop - 1;

      // Finale copy. Hide it as soon as the footer enters the viewport so the
      // sticky Section 08 stage cannot linger behind the footer; scrolling back
      // up restores it through the same arrival curve.
      if (finaleInnerRef.current) {
        finaleInnerRef.current.style.opacity = footerVisible
          ? "0"
          : String(smoothstep(0.55, 0.95, progress.finaleArrival));
      }

      // Section 08's closing cue. It is part of the section, so it is driven by
      // Section 08's own measured progress and appears only as the section's
      // pinned travel runs out. Once the footer owns the viewport it yields with
      // the rest of the section: the cue must never be read as footer chrome.
      const finale = geometryRef.current?.byId.get("finale");
      if (finaleCueRef.current) {
        const finaleProgress = finale ? sectionProgress(finale, scrollY, viewport) : 0;
        finaleCueRef.current.style.opacity = footerVisible
          ? "0"
          : String(smoothstep(0.72, 0.9, finaleProgress));
      }

      // Dock progress (same measured scroll range as the boundary model)
      if (barRef.current) {
        const scrollable = geometryRef.current?.maxScroll ?? document.documentElement.scrollHeight - viewport;
        barRef.current.style.width = `${clamp(scrollY / Math.max(1, scrollable)) * 100}%`;
      }

      // Release the fixed chapter/progress chrome as soon as the footer enters
      // the viewport. The finale's sticky stage has already ended at this exact
      // boundary, so the footer becomes the only remaining scroll surface.
      if (footerVisible !== footerInViewRef.current) {
        footerInViewRef.current = footerVisible;
        setFooterInView(footerVisible);
      }

      // Pause the WebGL scene while the Research + About panels fully cover it.
      const research = geometryRef.current?.byId.get("research");
      const about = geometryRef.current?.byId.get("about");
      const covered =
        research !== undefined &&
        about !== undefined &&
        scrollY >= research.top - 2 &&
        scrollY + viewport <= about.top + about.height + 2;
      setSceneActive(!covered && document.visibilityState !== "hidden");
    };

    const requestUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    chapterRecomputeRef.current = requestUpdate;

    const onVisibility = () => requestUpdate();

    const onResize = () => {
      measure();
      requestUpdate();
    };
    const onLoad = () => {
      measure();
      requestUpdate();
    };

    measure();
    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("load", onLoad);
    document.addEventListener("visibilitychange", onVisibility);

    let resizeObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        measure();
        requestUpdate();
      });
      resizeObserver.observe(document.body);
    }

    return () => {
      chapterRecomputeRef.current = null;
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", onLoad);
      document.removeEventListener("visibilitychange", onVisibility);
      resizeObserver?.disconnect();
    };
  }, [content.divisions.items.length, content.projects.items.length]);

  /** Escape closes the menu and returns focus to its trigger. */
  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  // Cinematic particle data-flow section transitions (state separate from content).
  const cinematic = useCinematicSectionTransitions({
    boundaries: CINEMATIC_TRANSITIONS,
    reducedMotion: reduceMotion,
    disabled: menuOpen || navigating || !ready,
  });

  useEffect(() => {
    if (!navigating) return;
    const timer = window.setTimeout(() => setNavigating(false), reduceRef.current ? 400 : 1400);
    return () => window.clearTimeout(timer);
  }, [navigating]);


  useEffect(() => {
    transitioningRef.current = cinematic.transitioning;
    if (!cinematic.transitioning) {
      // Re-derive the chapter from fresh scroll position once TRANSITIONING ends.
      chapterRecomputeRef.current?.();
    }
  }, [cinematic.transitioning]);

  /** Glitch burst on chapter change (disabled under reduced motion). */
  useEffect(() => {
    if (reduceMotion || chapter === 0 || cinematic.transitioning) return;
    const root = document.documentElement;
    root.classList.remove("narrative-glitch");
    void root.offsetWidth;
    root.classList.add("narrative-glitch");
    const timeout = window.setTimeout(() => root.classList.remove("narrative-glitch"), 340);
    return () => window.clearTimeout(timeout);
  }, [chapter, reduceMotion, cinematic.transitioning]);

  const toggleTheme = useCallback(() => {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    root.style.colorScheme = next;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // The attribute still works when storage is unavailable.
    }
  }, []);

  const toggleMotion = useCallback(() => {
    setReduceMotion((previous) => {
      const next = !previous;
      try {
        window.localStorage.setItem(MOTION_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors; the session still honours the toggle.
      }
      return next;
    });
  }, []);

  const handleMenuSelect = useCallback(
    (id: ChapterId) => {
      setMenuOpen(false);
      setNavigating(true);
      const element = document.getElementById(id);
      element?.scrollIntoView({ behavior: reduceRef.current ? "auto" : "smooth", block: "start" });
    },
    [],
  );

  const activeChapter = content.chapters[chapter] ?? content.chapters[0];
  const sceneRunning = (sceneActive || cinematic.transitioning) && !menuOpen;

  return (
    <div
      className={`narrative-root ${ready ? "is-ready" : ""} ${reduceMotion ? "is-reduced" : ""} ${
        cinematic.transitioning ? "is-cinematic-transition" : ""
      } ${footerInView ? "is-footer" : ""}`}
    >
      {/* Rendered in the initial HTML, not created by an effect: the first
          paint of a fresh document is always the loading screen. */}
      <NarrativeLoader
        reducedMotion={reduceMotion}
        ready={sceneReady}
        label={content.ui.loading[locale]}
        loadingLabel={content.ui.loadingLabel[locale]}
        onDone={handleLoaderDone}
      />

      <NarrativeScene
        progressRef={progressRef}
        transitionRef={cinematic.transitionRef}
        transitioning={cinematic.transitioning}
        theme={theme}
        reducedMotion={reduceMotion}
        locale={locale}
        active={sceneRunning}
        onSceneReady={handleSceneReady}
      />

      <a href="#narrative-main" className="skip-link">
        {content.ui.skip[locale]}
      </a>

      <NarrativeHeader
        locale={locale}
        content={content}
        theme={theme}
        menuOpen={menuOpen}
        onMenuToggle={() => setMenuOpen((open) => !open)}
        onThemeToggle={toggleTheme}
        menuButtonRef={menuButtonRef}
      />

      <NarrativeMenu
        open={menuOpen}
        locale={locale}
        content={content}
        onSelect={handleMenuSelect}
      />

      <main id="narrative-main" className="narrative-main" inert={menuOpen}>
        <NarrativeSections
          locale={locale}
          content={content}
          theme={theme}
          activePhilosophy={activePhilosophy}
          activeDivision={activeDivision}
          activeProject={activeProject}
          philosophyRailRef={philosophyRailRef}
          divisionTitleRef={divisionTitleRef}
          divisionCaptionRef={divisionCaptionRef}
          divisionDotsRef={divisionDotsRef}
          projectTitleRef={projectTitleRef}
          projectCaptionRef={projectCaptionRef}
          projectDotsRef={projectDotsRef}
          finaleInnerRef={finaleInnerRef}
          finaleCueRef={finaleCueRef}
        />
      </main>

      <NarrativeDock
        locale={locale}
        content={content}
        chapterIndex={chapter}
        chapterName={activeChapter.name[locale]}
        reduceMotion={reduceMotion}
        onToggleMotion={toggleMotion}
        barRef={barRef}
        inert={menuOpen}
        released={footerInView}
      />

      <noscript>
        <style>{`.narrative-loader{display:none!important}.narrative-root [data-reveal]{opacity:1!important;transform:none!important}`}</style>
      </noscript>
    </div>
  );
}
