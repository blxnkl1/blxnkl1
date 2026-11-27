"use client";

import { useEffect, useState } from "react";

/**
 * Tracks which page section is currently being read.
 *
 * The IntersectionObserver is used as a cheap wake-up signal (it fires exactly
 * when a section crosses the viewport band), while the decision itself is made
 * from geometry against a "reading line" below the sticky header and section
 * nav. That keeps the result stable for sections of very different heights, for
 * upward and downward scrolling, and near boundaries: an item only becomes
 * active once its top has passed the line, and the last one keeps the state
 * until the next one crosses it. No timers, no active state on click.
 *
 * The sticky offset is measured from the live header + section nav instead of a
 * hard-coded pixel value, so it stays correct when the header height, the
 * Persian line box, or the responsive breakpoint changes.
 */
const BOUNDARY_HYSTERESIS = 8;

function readingOffset(fallback: number): number {
  const header = document.querySelector("header");
  const nav = document.querySelector(".section-nav");
  const headerHeight = header instanceof HTMLElement ? header.offsetHeight : 0;
  const navHeight = nav instanceof HTMLElement ? nav.offsetHeight : 0;
  const measured = headerHeight + navHeight;
  return measured > 0 ? measured : fallback;
}

export function useActiveSection(ids: string[], headerOffset = 112) {
  const [active, setActive] = useState(ids[0] ?? "");
  const key = ids.join("|");

  useEffect(() => {
    const list = key.split("|").filter(Boolean);
    const elements = list
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => Boolean(element));

    if (elements.length === 0) return;

    let frame = 0;
    let current = elements[0].id;

    const measure = () => {
      frame = 0;
      // Reading line: a quarter into the viewport, below the sticky chrome.
      const line = readingOffset(headerOffset) + window.innerHeight * 0.24;

      let next = elements[0].id;
      for (const element of elements) {
        const top = element.getBoundingClientRect().top;
        // A small dead zone around the line stops the state from flickering
        // when the visitor rests exactly on a section boundary.
        const threshold = element.id === current ? line + BOUNDARY_HYSTERESIS : line - BOUNDARY_HYSTERESIS;
        if (top <= threshold) next = element.id;
      }

      // The final section can never reach the line on a short page; when the
      // document is scrolled to the end, it is the section being read.
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8;
      if (atEnd) next = elements[elements.length - 1].id;

      current = next;
      setActive((previous) => (previous === next ? previous : next));
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };

    schedule();

    const observer = new IntersectionObserver(schedule, {
      rootMargin: "-12% 0px -32% 0px",
      threshold: [0, 0.25, 0.5, 0.75, 1],
    });
    elements.forEach((element) => observer.observe(element));

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [key, headerOffset]);

  return active;
}
