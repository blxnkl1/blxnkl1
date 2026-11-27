import { divisions } from "./divisions";
import { products } from "./products";

/**
 * Every public route, as locale-independent segments.
 * `[]` is the home page; each locale renders the same set (Persian under /fa).
 */
export const staticSegments: string[][] = [
  [],
  ...divisions.map((division) => [division.id]),
  ["products"],
  ...products.map((product) => ["products", product.slug]),
  ["projects"],
  ["about"],
  ["updates"],
];
