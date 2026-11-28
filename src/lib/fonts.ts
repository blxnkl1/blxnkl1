import { Space_Grotesk, Vazirmatn } from "next/font/google";

/**
 * Space Grotesk carries the Latin brand typography (geometric, tight tracking),
 * Vazirmatn is the Persian face — proper Persian shaping, numerals and spacing.
 * Both expose CSS variables consumed by globals.css / tailwind.config.ts.
 */
export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-space",
});

export const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  display: "swap",
  variable: "--font-vazirmatn",
});

export const fontVariables = `${spaceGrotesk.variable} ${vazirmatn.variable}`;
