"use client";

import { useState } from "react";
import { getPaginationItems, type PaginationItem, whole } from "./pagination-items.ts";

export interface PaginationChangeDetails {
  event?: Event | undefined;
}

export interface UsePaginationOptions {
  /** How many pages there are. */
  count: number;
  /** The page that is shown, from 1. */
  page?: number | undefined;
  /** The page that is shown at first. @default 1 */
  defaultPage?: number | undefined;
  onPageChange?: ((page: number, details: PaginationChangeDetails) => void) | undefined;
  /** How many pages are shown on either side of the current one. @default 1 */
  siblings?: number | undefined;
}

export interface UsePaginationResult {
  /** The current page, never beyond the last. */
  page: number;
  items: PaginationItem[];
  hasPrevious: boolean;
  hasNext: boolean;
  /** Goes to a page. Beyond the ends, or to the current one, it does nothing. */
  setPage(page: number, event?: Event): void;
}

/** The behaviour of `<Pagination>`, for a look of your own. */
export function usePagination({ count, page, defaultPage = 1, onPageChange, siblings = 1 }: UsePaginationOptions): UsePaginationResult {
  const [own, setOwn] = useState(defaultPage);
  const last = whole(count, 0);
  const current = Math.min(whole(page ?? own, 1), Math.max(1, last));
  return {
    page: current,
    items: getPaginationItems(current, last, siblings),
    hasPrevious: current > 1,
    hasNext: current < last,
    setPage(next, event) {
      if (next === current || next < 1 || next > last) return;
      if (page === undefined) setOwn(next);
      onPageChange?.(next, { event });
    },
  };
}
