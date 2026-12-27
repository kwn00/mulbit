import { useSyncExternalStore } from "react";

export interface Route {
  slug: string;
  /** The id of a heading on that page. */
  heading: string;
}

/** `#action-button` is a page, `#action-button--props` a heading on it. No other signs survive in every link. */
export const linkTo = (slug: string, heading = "") => `#${slug}${heading ? `--${heading}` : ""}`;

let current: Route = { slug: "home", heading: "" };
function parse(): Route {
  let hash = "";
  try {
    hash = decodeURIComponent(location.hash.slice(1));
  } catch {
    // A broken link opens the start.
  }
  const [slug = "", ...rest] = hash.split("--");
  const next = { slug: slug || "home", heading: rest.join("--") };
  // The same object for the same route, or React would never settle.
  if (next.slug !== current.slug || next.heading !== current.heading) current = next;
  return current;
}

const subscribe = (listener: () => void) => {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
};

export const useRoute = () => useSyncExternalStore(subscribe, parse, () => current);
