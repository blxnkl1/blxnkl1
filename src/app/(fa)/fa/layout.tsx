import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "../../globals.css";
import SiteChrome from "@/components/layout/SiteChrome";
import ThemeScript from "@/components/system/ThemeScript";
import { getDictionary } from "@/i18n";
import { fontVariables } from "@/lib/fonts";
import { baseMetadata, organisationJsonLd } from "@/lib/seo";

export const metadata: Metadata = baseMetadata("fa");

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark light",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#070D0D" },
    { media: "(prefers-color-scheme: light)", color: "#F7FAF8" },
  ],
};

const dict = getDictionary("fa");
const jsonLd = JSON.stringify(organisationJsonLd("fa"));

export default function PersianRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={fontVariables} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body id="top">
        <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: jsonLd }} />
        <SiteChrome locale="fa" dict={dict}>
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
