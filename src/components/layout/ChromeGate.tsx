"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

interface ChromeGateProps {
  header: ReactNode;
  footer: ReactNode;
  skip: ReactNode;
  children: ReactNode;
}

/**
 * The home route owns its own narrative chrome (fixed header, menu, dock), but
 * still ends with the shared footer after the finale. All other routes keep the
 * catalogue header and footer. Deciding here keeps the server-rendered chrome
 * out of the home page's client bundle.
 */
export default function ChromeGate({ header, footer, skip, children }: ChromeGateProps) {
  const pathname = usePathname() ?? "/";
  const trimmed = pathname.replace(/\/+$/, "") || "/";
  const isHome = trimmed === "/" || trimmed === "/fa";

  return (
    <>
      {isHome ? (
        children
      ) : (
        <>
          {skip}
          {header}
          <main id="main">{children}</main>
        </>
      )}
      {isHome ? <div className="narrative-home-footer">{footer}</div> : footer}
    </>
  );
}
