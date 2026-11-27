import type { Product } from "./types";

/**
 * Products with a public detail route (/products/[slug]).
 *
 * IMPORTANT CONTENT POLICY
 * ------------------------
 * The entries below are the project names the owner nominated for the catalogue.
 * Their public descriptions, statuses, and links could not be verified in this
 * environment (no owner repository or hosting access), so every entry is marked
 * `review: "draft"`. Drafts are rendered with a visible notice and contain no
 * invented release dates, metrics, downloads, screenshots, or links.
 *
 * To publish an entry: confirm the facts with the owner, replace `summary`,
 * set the real `status`, and change `review` to "verified".
 */
export const products: Product[] = [
  {
    slug: "fukan",
    name: "Fukan",
    division: "apps",
    status: "in-development",
    type: "product",
    review: "draft",
    featured: true,
    tags: [],
    summary: {
      en: "A blxnkl1 apps product. Public description, status, and links are pending verification by the team.",
      fa: "محصولی از blxnkl1 apps. توضیح عمومی، وضعیت و پیوندهای آن هنوز به تأیید تیم نرسیده است.",
    },
  },
  {
    slug: "damyar",
    name: "Damyar",
    division: "apps",
    status: "in-development",
    type: "product",
    review: "draft",
    featured: true,
    tags: [],
    summary: {
      en: "A blxnkl1 apps product. Public description, status, and links are pending verification by the team.",
      fa: "محصولی از blxnkl1 apps. توضیح عمومی، وضعیت و پیوندهای آن هنوز به تأیید تیم نرسیده است.",
    },
  },
];

export function getProduct(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}
