import type { Division, DivisionId } from "./types";

/**
 * The four blxnkl1 divisions. Names are brand names and stay in Latin script in
 * both locales; descriptions and focus areas are fully localised.
 */
export const divisions: Division[] = [
  {
    id: "apps",
    index: "01",
    name: "blxnkl1 apps",
    path: "/apps",
    shape: "grid",
    tagline: {
      en: "Software that reaches people.",
      fa: "نرم‌افزاری که به دست مردم می‌رسد.",
    },
    description: {
      en: "Applications and software products built inside the group — web platforms, desktop tools, and the shared product infrastructure underneath them.",
      fa: "اپلیکیشن‌ها و محصولات نرم‌افزاری که درون گروه ساخته می‌شوند؛ از پلتفرم‌های وب و ابزارهای دسکتاپ تا زیرساخت مشترک محصول.",
    },
    focus: {
      en: ["Web applications", "Desktop software", "Developer tools", "Product infrastructure"],
      fa: ["اپلیکیشن‌های وب", "نرم‌افزار دسکتاپ", "ابزارهای توسعه", "زیرساخت محصول"],
    },
  },
  {
    id: "labs",
    index: "02",
    name: "blxnkl1 labs",
    path: "/labs",
    shape: "neural",
    tagline: {
      en: "Research before it becomes a product.",
      fa: "پژوهش، پیش از آن‌که محصول شود.",
    },
    description: {
      en: "The research and development wing: applied AI, experimental engineering, and long-horizon work that later becomes a product or a technical publication.",
      fa: "بازوی پژوهش و توسعه گروه: هوش مصنوعی کاربردی، مهندسی آزمایشی و کارهای بلندمدتی که بعدها به محصول یا انتشار فنی تبدیل می‌شوند.",
    },
    focus: {
      en: ["Applied AI", "Experimental systems", "Performance and graphics research", "Technical writing"],
      fa: ["هوش مصنوعی کاربردی", "سیستم‌های آزمایشی", "پژوهش کارایی و گرافیک", "نگارش فنی"],
    },
  },
  {
    id: "games",
    index: "03",
    name: "blxnkl1 games",
    path: "/games",
    shape: "energy",
    tagline: {
      en: "Worlds worth playing in.",
      fa: "دنیاهایی که ارزش بازی کردن دارند.",
    },
    description: {
      en: "Game development and interactive entertainment — mechanics, engines, and the art direction that make a world feel alive.",
      fa: "توسعهٔ بازی و سرگرمی تعاملی؛ از مکانیک‌ها و موتورها تا کارگردانی هنری که یک دنیا را زنده می‌کند.",
    },
    focus: {
      en: ["Game development", "Interactive experiences", "Engines and tooling", "Narrative systems"],
      fa: ["توسعه بازی", "تجربه‌های تعاملی", "موتورها و ابزارها", "سیستم‌های روایی"],
    },
  },
  {
    id: "sec",
    index: "04",
    name: "blxnkl1 sec",
    path: "/sec",
    shape: "security",
    tagline: {
      en: "Built to hold under pressure.",
      fa: "ساخته‌شده برای دوام در شرایط سخت.",
    },
    description: {
      en: "Information security products and security engineering: defensive tooling, analysis, and the research that keeps systems trustworthy.",
      fa: "محصولات امنیت اطلاعات و مهندسی امنیت: ابزارهای دفاعی، تحلیل و پژوهش‌هایی که اعتماد به سیستم‌ها را حفظ می‌کنند.",
    },
    focus: {
      en: ["Security engineering", "Defensive tooling", "Threat analysis", "Secure systems research"],
      fa: ["مهندسی امنیت", "ابزارهای دفاعی", "تحلیل تهدید", "پژوهش سیستم‌های امن"],
    },
  },
];

export function getDivision(id: DivisionId): Division {
  const division = divisions.find((item) => item.id === id);
  if (!division) throw new Error(`Unknown division: ${id}`);
  return division;
}
