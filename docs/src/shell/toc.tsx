import { useEffect, useMemo, useState } from "react";
import type { Page } from "../manifest.ts";
import { linkTo } from "../router.ts";

/** The height of a line in the list, which grows with the letters of the reader. */
const ROW = 1.75 * Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
const X = { 2: 1, 3: 13 } as const;

/** The headings on the screen, marked on a line that steps in and out with their depth. */
export function Toc({ page }: { page: Page }) {
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const { headings } = page;
  useEffect(() => {
    const nodes = headings.map((each) => document.getElementById(each.id)).filter((node) => node !== null);
    if (!nodes.length) return;
    const read = () => {
      const top = 120;
      const bottom = innerHeight * 0.6;
      const places = nodes.map((node) => node.getBoundingClientRect().top);
      const next = new Set<string>();
      let last = 0;
      places.forEach((place, i) => {
        if (place <= top) last = i;
        if (place > top && place < bottom) next.add(nodes[i]!.id);
      });
      // The one being read has often left the screen while its text is still there.
      if (places[last]! <= top) next.add(nodes[last]!.id);
      if (!next.size) next.add(nodes[0]!.id);
      setSeen((before) => (before.size === next.size && [...next].every((id) => before.has(id)) ? before : next));
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    return () => {
      removeEventListener("scroll", read);
      removeEventListener("resize", read);
    };
  }, [headings]);

  const path = useMemo(() => {
    let d = "";
    headings.forEach((each, i) => {
      const x = X[each.depth as 2 | 3];
      const y = i * ROW;
      d += i === 0 ? `M${x} ${y}` : ` L${x} ${y + 6}`;
      d += ` L${x} ${y + ROW - 6}`;
    });
    return d;
  }, [headings]);

  if (headings.length < 2) return <div className="toc" />;
  const marked = headings.map((each, i) => (seen.has(each.id) ? i : -1)).filter((i) => i >= 0);
  const from = (marked[0] ?? 0) * ROW;
  const to = ((marked.at(-1) ?? 0) + 1) * ROW;
  const height = headings.length * ROW;
  return (
    <nav className="toc" aria-label="목차">
      <p>목차</p>
      <div className="toc-list" style={{ height }}>
        <svg width="16" height={height} aria-hidden>
          <path d={path} />
          <path d={path} className="toc-mark" style={{ clipPath: `inset(${from}px 0 ${height - to}px 0)` }} />
        </svg>
        <ul>
          {headings.map((each) => (
            <li key={each.id} data-depth={each.depth}>
              <a href={linkTo(page.slug, each.id)} data-seen={seen.has(each.id) || undefined} title={each.text}>
                {each.text}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
