import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolveRoute, routeParams } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo";

interface PageProps {
  params: Promise<{ slug?: string[] }>;
}

/** Only the routes listed in generateStaticParams exist (static export). */
export const dynamicParams = false;

export function generateStaticParams() {
  return routeParams();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug = [] } = await params;
  const route = resolveRoute("en", slug);
  if (!route) return {};
  return pageMetadata({ locale: "en", path: route.path, title: route.title, description: route.description });
}

export default async function EnglishPage({ params }: PageProps) {
  const { slug = [] } = await params;
  const route = resolveRoute("en", slug);
  if (!route) notFound();
  return route.element;
}
