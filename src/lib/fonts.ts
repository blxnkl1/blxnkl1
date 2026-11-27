import { Inter, Vazirmatn } from "next/font/google";

/**
 * Inter carries the Latin brand typography (tight tracking, geometric),
 * Vazirmatn is the Persian face — proper Persian shaping, numerals and spacing.
 * Both expose CSS variables consumed by globals.css / tailwind.config.ts.
 */
export const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  display: "swap",
  variable: "--font-vazirmatn",
});

export const fontVariables = `${inter.variable} ${vazirmatn.variable}`;
