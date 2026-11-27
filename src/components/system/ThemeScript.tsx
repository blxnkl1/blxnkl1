import { THEME_STORAGE_KEY } from "@/lib/theme";

/**
 * Applies the saved theme (or the system preference on a first visit) before the
 * first paint, so there is never a light/dark flash. Runs as a blocking inline
 * script in <head>; all reads are guarded for private-mode storage errors.
 */
export default function ThemeScript() {
  const script = `(function(){try{var k="${THEME_STORAGE_KEY}";var s=localStorage.getItem(k);var m=window.matchMedia("(prefers-color-scheme: light)").matches;var t=(s==="light"||s==="dark")?s:(m?"light":"dark");document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t;}catch(e){document.documentElement.dataset.theme="dark";}})();`;

  return <script dangerouslySetInnerHTML={{ __html: script }} suppressHydrationWarning />;
}
