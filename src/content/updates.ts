import type { UpdateEntry } from "./types";

/**
 * Repository-managed fallback for the /updates feed.
 *
 * The site prefers CMS-published entries (see src/lib/cms). When no CMS is
 * configured — the default for this static-export deployment — this file is the
 * source of truth, so the feed is never empty or broken.
 */
export const repositoryUpdates: UpdateEntry[] = [
  {
    slug: "blxnkl1-platform",
    date: "2026-11-27",
    kind: "brand",
    source: "repository",
    title: {
      en: "blxnkl1 now presents its four divisions in one place",
      fa: "چهار بخش blxnkl1، اکنون در یک جا",
    },
    summary: {
      en: "The site has been rebuilt around the group's own products instead of client services, with dedicated pages for apps, labs, games, and sec.",
      fa: "این وب‌سایت بر پایهٔ محصولات خود گروه بازطراحی شده است، نه خدمات سفارشی؛ با صفحه‌های اختصاصی برای apps، labs، games و sec.",
    },
    body: {
      en: [
        "blxnkl1 — Blank the First — is an independent technology group. This new site replaces the previous creative-studio presentation with a catalogue of the work the group builds and owns.",
        "Every division has a dedicated page and its own particle formation, and the product and project index can be filtered by division, status, and type. English and Persian are both first-class, including right-to-left layout.",
        "Catalogue entries marked as drafts are awaiting verification. Nothing is published with an invented release date, download link, or capability claim.",
      ],
      fa: [
        "blxnkl1 — بلنکِ نخست — یک گروه فناوری مستقل است. این وب‌سایت تازه، معرفی پیشین با عنوان استودیوی خلاق را با فهرستی از کارهایی که گروه می‌سازد و مالکشان است جایگزین می‌کند.",
        "هر بخش صفحه اختصاصی و آرایش ذرات خودش را دارد و فهرست محصولات و پروژه‌ها را می‌توان بر پایه بخش، وضعیت و نوع فیلتر کرد. انگلیسی و فارسی هر دو کامل پشتیبانی می‌شوند، از جمله چیدمان راست‌به‌چپ.",
        "مواردی که برچسب پیش‌نویس دارند در انتظار تأیید هستند؛ هیچ تاریخ انتشار، پیوند دانلود یا ادعای توانمندی‌ای به‌صورت ساختگی منتشر نمی‌شود.",
      ],
    },
    links: [
      { label: { en: "Explore the divisions", fa: "مشاهدهٔ بخش‌ها" }, href: "/#divisions" },
      { label: { en: "Open the project index", fa: "فهرست پروژه‌ها" }, href: "/projects" },
    ],
  },
];
