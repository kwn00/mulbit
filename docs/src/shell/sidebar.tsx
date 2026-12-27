import { useEffect, useRef } from "react";
import { BY_SLUG } from "../manifest.ts";
import type { NavSection } from "../nav.ts";
import { linkTo } from "../router.ts";

export function NavList({ section, slug, onNavigate }: { section: NavSection; slug: string; onNavigate?: () => void }) {
  return section.groups.map((group) => (
    <div className="nav-group" key={group.title ?? section.id}>
      {group.title && <p className="nav-title">{group.title}</p>}
      <ul>
        {group.pages.map((each) => {
          const page = BY_SLUG.get(each);
          return (
            page && (
              <li key={each}>
                <a href={linkTo(each)} aria-current={each === slug ? "page" : undefined} onClick={onNavigate}>
                  {/* The first page of a section is named after it. In its own list it is the overview. */}
                  {each === section.id ? "Overview" : page.title}
                </a>
              </li>
            )
          );
        })}
      </ul>
    </div>
  ));
}

export function Sidebar({ section, slug }: { section: NavSection; slug: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    // Into view in the list only: `scrollIntoView` would move the page as well.
    const list = ref.current;
    const link = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list || !link) return;
    const top = link.offsetTop - list.offsetTop;
    if (top < list.scrollTop + 40 || top > list.scrollTop + list.clientHeight - 80) list.scrollTop = top - list.clientHeight / 3;
  }, [slug]);
  return (
    <nav ref={ref} className="sidebar" aria-label={section.title}>
      <NavList section={section} slug={slug} />
    </nav>
  );
}
