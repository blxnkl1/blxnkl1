import NarrativeExperience from "@/components/narrative/NarrativeExperience";
import { getNarrativeContent } from "@/content/narrative";
import type { Locale } from "@/i18n/config";

/**
 * The home route is the approved scroll narrative: one continuous story from
 * the loader through the divisions, projects, research, about, updates and the
 * Section 08 finale. Interior routes keep their own catalogue chrome.
 */
export default function HomeView({ locale }: { locale: Locale }) {
  return <NarrativeExperience locale={locale} content={getNarrativeContent(locale)} />;
}
