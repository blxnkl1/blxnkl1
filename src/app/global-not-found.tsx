import Link from "next/link";
import "./globals.css";
import BrandMark from "@/components/brand/BrandMark";
import ThemeScript from "@/components/system/ThemeScript";
import { fontVariables } from "@/lib/fonts";

export const metadata = {
  title: "404 — blxnkl1",
  description: "This page is blank. The address you followed does not exist.",
  robots: { index: false, follow: false },
};

/**
 * Global 404 for unmatched URLs. The app has two root layouts (EN and FA), so it
 * has no single layout to render through — this file is a complete document and
 * therefore imports the global stylesheet itself.
 */
export default function GlobalNotFound() {
  return (
    <html lang="en" dir="ltr" className={fontVariables} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-screen">
        <main className="relative flex min-h-screen flex-col items-center justify-center px-6 py-20 text-center">
          <div className="grid-hairlines pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />

          <div className="relative">
            <BrandMark className="mx-auto h-16 w-16 text-primary" glow />
            <p className="mt-8 font-mono text-[10px] uppercase tracking-brand text-faint">404 / blank</p>

            <h1 className="mt-6 text-[clamp(2rem,6vw,3.5rem)] font-semibold tracking-[-0.03em]">This page is blank.</h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted">
              The address you followed does not exist — or the work behind it has not been made public yet.
            </p>

            <p lang="fa" dir="rtl" className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
              نشانی‌ای که باز کرده‌اید وجود ندارد — یا کاری که پشت آن است هنوز منتشر نشده.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link href="/" className="btn btn-solid">
                Back to home
              </Link>
              <Link href="/fa/" className="btn" lang="fa" hrefLang="fa">
                نسخه فارسی
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
