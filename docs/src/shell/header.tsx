import { useEffect, useState } from "react";
import { GlassSurface } from "mulbit";
import { Mark, Menu, Moon, Search, Sun } from "../icons.tsx";
import { NAV } from "../nav.ts";
import { linkTo } from "../router.ts";
import { useTheme } from "../settings.ts";
import { MobileMenu } from "./mobile-menu.tsx";
import { SearchDialog } from "./search.tsx";
import { ui } from "./store.ts";

/** Three capsules that gather into one once the page has left the top. */
export function Header({ section, slug }: { section: string | undefined; slug: string }) {
  const [scrolled, setScrolled] = useState(false);
  const { theme, setMode } = useTheme();
  useEffect(() => {
    const read = () => setScrolled(scrollY > 12);
    read();
    addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, []);

  return (
    <>
      <div className="header-edge" data-home={slug === "home" || undefined} data-scrolled={scrolled || undefined} aria-hidden />
      <header className="header" data-home={slug === "home" || undefined}>
        <GlassSurface className="header-mark" shape="pill" elevation="bar" material="regular" render={<a href="#home" aria-label="Mulbit 처음으로" />}>
          <Mark width="22" height="22" />
          <span>Mulbit</span>
        </GlassSurface>
        <GlassSurface className="header-nav" shape="pill" elevation="bar" material="regular" render={<nav aria-label="사이트" />}>
          {NAV.map((each) => (
            <a key={each.id} href={linkTo(each.groups[0]!.pages[0]!)} aria-current={each.id === section ? "true" : undefined}>
              {each.title}
            </a>
          ))}
        </GlassSurface>
        <GlassSurface className="header-tools" shape="pill" elevation="bar" material="regular">
          <button type="button" aria-label={theme === "dark" ? "밝은 테마로 바꾸기" : "어두운 테마로 바꾸기"} onClick={() => setMode(theme === "dark" ? "light" : "dark")}>
            {theme === "dark" ? <Sun /> : <Moon />}
          </button>
          <button type="button" aria-label="검색" aria-keyshortcuts="Meta+K Control+K" onClick={() => ui.open("search")}>
            <Search />
          </button>
          <button type="button" className="header-menu" aria-label="메뉴" onClick={() => ui.open("menu")}>
            <Menu />
          </button>
        </GlassSurface>
      </header>
      <SearchDialog />
      <MobileMenu section={section} slug={slug} />
    </>
  );
}
