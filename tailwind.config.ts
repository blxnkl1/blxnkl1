import type { Config } from "tailwindcss";

/**
 * Colours are CSS custom properties (see src/app/globals.css) so the dark and
 * light themes switch by attribute alone. Never hard-code brand hex values in
 * components — extend this map instead.
 */
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        elevated: "var(--surface-2)",
        line: "var(--border)",
        fg: "var(--fg)",
        muted: "var(--muted)",
        faint: "var(--faint)",
        primary: "var(--primary)",
        secondary: "var(--secondary)",
        accent: "var(--accent)",
        danger: "var(--danger)",
        apps: "var(--div-apps)",
        labs: "var(--div-labs)",
        games: "var(--div-games)",
        sec: "var(--div-sec)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "var(--font-vazirmatn)", "ui-sans-serif", "system-ui", "sans-serif"],
        fa: ["var(--font-vazirmatn)", "var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      letterSpacing: {
        brand: "0.42em",
        eyebrow: "0.24em",
      },
      maxWidth: {
        page: "78rem",
        prose: "44rem",
      },
      transitionTimingFunction: {
        brand: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both",
        "pulse-soft": "pulse-soft 5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
