import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { corners, SearchField, useGlass } from "@mulbit/react";
import { type Page, PAGES } from "../manifest.ts";
import { NAV } from "../nav.ts";
import { linkTo } from "../router.ts";
import { ui, usePanel } from "./store.ts";

interface Hit {
  page: Page;
  heading?: { text: string; id: string };
  score: number;
}

const plain = (text: string) => text.toLowerCase().replace(/[\s-]+/g, "");

/** Names first, then the words a page is also known by, its headings, and what it says. Particles do not matter: any part of a word counts. */
function find(query: string): Hit[] {
  const wanted = plain(query);
  if (!wanted) return [];
  const hits: Hit[] = [];
  for (const page of PAGES) {
    const title = plain(page.title);
    let score = title === wanted ? 1000 : title.startsWith(wanted) ? 900 : title.includes(wanted) ? 800 : 0;
    for (const word of page.keywords) {
      const known = plain(word);
      score = Math.max(score, known === wanted ? 950 : known.startsWith(wanted) ? 750 : known.includes(wanted) ? 600 : 0);
    }
    const heading = page.headings.find((each) => plain(each.text).includes(wanted));
    if (heading) score = Math.max(score, 400);
    if (plain(page.description).includes(wanted)) score = Math.max(score, 300);
    if (!score && plain(page.text).includes(wanted)) score = 100;
    if (score) hits.push({ page, score, ...(heading && score <= 400 ? { heading } : {}) });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, 12);
}

const START = ["installation", "material", "action-button", "bottom-navigation", "dialog", "ai"];

export function SearchDialog() {
  const open = usePanel() === "search";
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const late = useDeferredValue(query);
  const hits = useMemo(() => (late.trim() ? find(late) : START.map((slug) => ({ page: PAGES.find((page) => page.slug === slug)!, score: 0 }) as Hit).filter((hit) => hit.page)), [late]);
  const pane = useGlass({ material: "thick", elevation: "floating" });
  useEffect(() => setAt(0), [late]);
  useEffect(() => {
    list.current?.children[at]?.scrollIntoView({ block: "nearest" });
  }, [at]);

  const go = (hit: Hit | undefined) => {
    if (!hit) return;
    location.hash = linkTo(hit.page.slug, hit.heading?.id);
    ui.close();
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (next) return;
        ui.close();
        setQuery("");
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="search-backdrop" />
        <Dialog.Popup ref={pane.ref} className={`${pane.className} search`} style={corners(32)} initialFocus={input} aria-label="문서 검색">
          <SearchField
            ref={input}
            variant="filled"
            aria-label="검색어"
            placeholder="무엇이든 검색해보세요"
            value={query}
            onValueChange={setQuery}
            role="combobox"
            aria-expanded
            aria-controls="search-hits"
            aria-activedescendant={hits[at] ? `hit-${at}` : undefined}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                setAt((was) => (was + (event.key === "ArrowDown" ? 1 : -1) + hits.length) % Math.max(1, hits.length));
              } else if (event.key === "Enter") {
                event.preventDefault();
                go(hits[at]);
              }
            }}
          />
          <ul id="search-hits" role="listbox" aria-label={late.trim() ? "검색 결과" : "자주 찾는 문서"} ref={list}>
            {hits.map((hit, i) => (
              <li key={hit.page.slug} id={`hit-${i}`} role="option" aria-selected={i === at} onPointerMove={() => setAt(i)} onClick={() => go(hit)}>
                <span>
                  <strong>{hit.page.title}</strong>
                  {hit.heading && <em>{hit.heading.text}</em>}
                </span>
                <small>{hit.page.group ?? NAV.find((each) => each.id === hit.page.section)?.title}</small>
              </li>
            ))}
          </ul>
          {!hits.length && <p className="search-none">‘{late}’에 맞는 문서가 없어요.</p>}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
