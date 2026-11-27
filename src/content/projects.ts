import type { Project } from "./types";

/**
 * Public project index. Same content policy as products: only nominated names
 * are listed, every entry is a draft until the owner verifies status, scope, and
 * visibility, and no research initiative is presented as a released product.
 */
export const projects: Project[] = [
  {
    slug: "tachyon",
    name: "Tachyon",
    division: "labs",
    status: "research",
    type: "research",
    review: "draft",
    tags: [],
    summary: {
      en: "A research initiative tracked under blxnkl1 labs. Scope and findings are pending verification; nothing has been published as a product.",
      fa: "طرحی پژوهشی در blxnkl1 labs. دامنه و یافته‌ها هنوز تأیید نشده‌اند و هیچ بخشی از آن به‌عنوان محصول منتشر نشده است.",
    },
  },
  {
    slug: "mcci",
    name: "MCCI",
    division: "labs",
    status: "in-development",
    type: "development",
    review: "draft",
    tags: [],
    summary: {
      en: "A development project tracked under blxnkl1 labs. Public description and current status are pending verification by the team.",
      fa: "پروژه‌ای توسعه‌ای در blxnkl1 labs. توضیح عمومی و وضعیت فعلی آن در انتظار تأیید تیم است.",
    },
  },
  {
    slug: "tesseract",
    name: "Tesseract",
    division: "sec",
    status: "research",
    type: "research",
    review: "draft",
    tags: [],
    summary: {
      en: "A security research track under blxnkl1 sec. Public scope and results are pending verification; no capability claims are made here.",
      fa: "مسیر پژوهشی امنیتی در blxnkl1 sec. دامنه و نتایج عمومی هنوز تأیید نشده‌اند و هیچ ادعایی دربارهٔ توانمندی‌ها مطرح نمی‌شود.",
    },
  },
];
