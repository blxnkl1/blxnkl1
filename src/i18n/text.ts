import type { Localized } from "@/content/types";
import type { Locale } from "./config";

/** Pick the localised variant of any content value. */
export function pick<T>(value: Localized<T>, locale: Locale): T {
  return value[locale];
}

export function pickList(value: Localized<string[]>, locale: Locale): string[] {
  return value[locale];
}

/** Locale-aware date, including Persian digits for `fa`. */
export function formatDate(iso: string, locale: Locale): string {
  const date = new Date(`${iso}T00:00:00Z`);
  return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/**
 * Localise a plain count (Persian pages use Persian digits, English uses Latin).
 * Design numerals such as division indices stay in the brand's mono style.
 */
export function formatCount(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-GB").format(value);
}

/** Replace {token} placeholders in a dictionary template. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
