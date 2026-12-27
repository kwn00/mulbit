import type { ComponentType } from "react";
import pages from "../.generated/manifest.json";
import { ORDER } from "./nav.ts";

export type Page = (typeof pages)[number] & { group?: string };
export const PAGES = pages as Page[];
export const BY_SLUG = new Map(PAGES.map((page) => [page.slug, page]));

const modules = import.meta.glob<{ default: ComponentType }>("../content/**/*.mdx");
export const loadPage = (page: Page) => modules[`../content/${page.file}`]!();

export function neighbours(slug: string): [Page | undefined, Page | undefined] {
  const at = ORDER.findIndex((each) => each.slug === slug);
  return [BY_SLUG.get(ORDER[at - 1]?.slug ?? ""), BY_SLUG.get(ORDER[at + 1]?.slug ?? "")];
}
