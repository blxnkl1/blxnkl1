import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * The site is deployed as a static export (output directory `out/`, servable
   * by any static host, e.g. Cloudflare Pages; see .github/workflows/deploy.yml
   * for the existing GitHub Pages path). Every route must be prerenderable at
   * build time — do not add server features (API routes, middleware, ISR).
   */
  output: "export",
  images: {
    unoptimized: true,
  },
  /**
   * GitHub Pages serves directory indexes; trailing slashes keep deep links
   * such as /products/fukan working without extension rewriting.
   */
  trailingSlash: true,
  /**
   * The app uses two root layouts (English at `/`, Persian under `/fa`) so each
   * locale can set `lang`/`dir` on <html>. With multiple root layouts there is
   * no single layout to render an unmatched-URL 404 from, so the global
   * not-found convention is required.
   */
  experimental: {
    globalNotFound: true,
  },
  /** Keep the development overlay out of design QA screenshots. */
  devIndicators: false,
};

export default nextConfig;
