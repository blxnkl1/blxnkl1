# Persian Localization Review — blxnkl1

Status: **rewritten and build-verified; native-speaker editorial approval still required.**

This document records the Persian (fa) copy rewrite for the blxnkl1 rebrand. The
Persian site is not a literal translation of the English source; it is written as
Persian product copy with its own terminology decisions, then checked against the
English meaning for technical accuracy.

## 1. Reviewed surfaces

| Surface | Source | Reviewed |
|---|---|---|
| Homepage (hero, divisions, products, projects, research, about, updates) | `src/i18n/dictionaries/fa.ts` | Yes |
| Navigation, header, mobile menu, section nav | `fa.ts`, `SiteHeader`, `SectionNav` | Yes |
| Division pages (apps, labs, games, sec) | `fa.ts`, `src/content/divisions.ts` | Yes |
| Products list and product detail | `fa.ts`, `src/content/products.ts` | Yes |
| Projects index and filters | `fa.ts`, `src/content/projects.ts` | Yes |
| About page | `fa.ts` | Yes |
| Updates feed | `fa.ts`, `src/content/updates.ts` | Yes |
| Footer | `fa.ts` | Yes |
| Buttons, CTAs, status/type labels, empty states, draft notices | `fa.ts` | Yes |
| Metadata and SEO descriptions | `fa.ts` via `src/lib/routes.tsx` / `src/lib/seo.ts` | Yes |
| 404 page | `fa.ts` | Yes |
| Accessibility labels | `fa.ts` | Yes |

## 2. Major terminology decisions

| English | Persian used | Rationale |
|---|---|---|
| Independent technology group | گروه فناوری مستقل | Neutral, factual; avoids "شرکت" or "استودیو" |
| Divisions | بخش‌ها | Short, natural in navigation; each division is a part of one group |
| Division (page eyebrow) | بخش | Singular form of the same term |
| Products | محصولات | Standard product term |
| Projects | پروژه‌ها | Standard; distinguishes project index from products |
| Research | پژوهش | More precise than "تحقیق" for R&D work |
| Updates | به‌روزرسانی‌ها | Explicit; "تازه‌ها" is used only as a homepage eyebrow |
| Draft | پیش‌نویس | Matches the "awaiting verification" policy |
| In development | در حال توسعه | Neutral status, not a promise |
| Beta | نسخهٔ آزمایشی | Clear to non-technical readers |
| Released | منتشرشده | Factual |
| Repository | مخزن کد | Avoids bare "ریپازیتوری" |
| Website | وبگاه | Persian equivalent; "وب‌سایت" retained in prose where it reads better |
| Open on GitHub | مشاهده در گیت‌هاب | Brand name unchanged |
| Build and own | می‌سازیم و مالکشان هستیم | States ownership without marketing tone |
| Applied AI | هوش مصنوعی کاربردی | Standard academic/industry phrasing |
| Threat analysis | تحلیل تهدید | Security term kept precise |
| Operating principles | اصول کار | Concise, not "اصول عملیاتی" |
| Accessible by default | دسترس‌پذیری پیش‌فرض | Standard accessibility term |

Brand and product names (`blxnkl1`, `blxnkl1 apps/labs/games/sec`, `Fukan`,
`Damyar`, `Tachyon`, `MCCI`, `Tesseract`) remain in Latin script in both locales.

## 3. Rewritten sections (representative)

- **Homepage hero** — removed literal phrasing, kept the brand promise
  "فراتر از شناخته‌ها می‌سازیم." and rewrote the description as active Persian
  ("نرم‌افزار می‌سازیم، فناوری‌های تازه را می‌کاویم…").
- **Research section** — "پژوهش، پیش از آن‌که به محصول تبدیل شود." replaces the
  more literal "پیش از آن‌که محصول شود"; the note now says research is presented
  as initiatives, never as shipped capability.
- **About page** — philosophy, mission, vision, and "how the group works" were
  rewritten as continuous Persian prose; "مسیر هنری" became "کارگردانی هنری".
- **Division copy** — taglines and descriptions rewritten; e.g. games
  "دنیاهایی که ارزش بازی کردن دارند." and sec "ساخته‌شده برای دوام در شرایط سخت."
- **Status and draft language** — unified around "پیش‌نویس" and "تأیید مالک" so
  every catalogue page explains the same policy in the same words.
- **Buttons and CTAs** — normalized to "مشاهدهٔ …" / "همهٔ …" with the Persian
  ezafe, instead of mixing "مرور", "مشاهده" and bare nouns.
- **Metadata/SEO** — Persian title and description now derive from the brand
  title ("بلنکِ نخست") and the same group description used on the page.

## 4. Editorial rules applied

- No sentence-by-sentence translation; meaning preserved, phrasing rebuilt.
- Persian ezafe written with the correct marker (ٔ) where it improves reading.
- Technical terms are Persian unless the English term is the actual product name.
- No invented capabilities, dates, links, metrics, or research results.
- Consistent second person: the site addresses the reader as "شما" only in CTAs,
  otherwise uses impersonal/plural constructions.
- No exclamation marks or superlatives; the tone stays factual.

## 5. Remaining editorial uncertainties

1. **Native-speaker sign-off is still required.** This rewrite was produced by a
   non-native editor. A Persian-speaking editor should read the full site once
   for rhythm, ezafe placement, and domain vocabulary before publishing.
2. **"بخش" vs "واحد" for division.** "بخش" was chosen for navigation brevity;
   an owner may prefer "واحد" if the corporate structure is meant to sound formal.
3. **"وبگاه" vs "وب‌سایت".** Both are used deliberately; a final pass should pick
   one if strict consistency is preferred.
4. **"به‌روزرسانی‌ها" is long in the header.** It fits at desktop width; a native
   editor may prefer the shorter "تازه‌ها" for the top navigation only.
5. **Persian digits.** Dates and counts use `Intl` `fa-IR` (Persian digits), while
   division indices (01–04) stay Latin by design. Confirm this is intended.

## 6. Verification

- `npm run typecheck` passes: `fa` is typed as `Dictionary`, so every key exists.
- `npm run build` generates all `/fa` routes with `<html lang="fa" dir="rtl">`.
- A scan of `out/fa` for common English UI strings returned zero matches.
- Browser checks confirmed RTL navigation, section labels, and page titles render
  in Persian.


