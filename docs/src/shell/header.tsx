import { ButtonGroup, ButtonGroupItem, GlassSurface, Popover, ScrollEdge, TopNavigation } from "@mulbit/react";
import { Mark, Menu, Moon, Search, Sun, Tinting } from "../icons.tsx";
import { NAV } from "../nav.ts";
import { linkTo } from "../router.ts";
import { useTheme } from "../settings.ts";
import { MobileMenu } from "./mobile-menu.tsx";
import { SearchDialog } from "./search.tsx";
import { ui } from "./store.ts";
import { TintingSlider } from "./tinting.tsx";

/** Three panes of glass over the page, which dissolves beneath them. */
export function Header({ section, slug }: { section: string | undefined; slug: string }) {
  const { theme, setMode } = useTheme();
  return (
    <>
      <header className="header" data-mulbit-together="">
        <ScrollEdge />
        <div className="header-row">
          <GlassSurface className="header-mark" shape="pill" elevation="bar" interactive render={<a href="#home" aria-label="Mulbit 처음으로" />}>
            <Mark width="22" height="22" />
            <span>Mulbit</span>
          </GlassSurface>
          <TopNavigation.Tabs className="header-nav" aria-label="사이트" value={section ?? null}>
            {NAV.map((each) => (
              <TopNavigation.Tab key={each.id} value={each.id} render={<a href={linkTo(each.groups[0]!.pages[0]!)} />}>
                {each.title}
              </TopNavigation.Tab>
            ))}
          </TopNavigation.Tabs>
          <ButtonGroup className="header-tools" aria-label="사이트 도구">
            <Popover.Root>
              <Popover.Trigger render={<ButtonGroupItem icon={<Tinting />} aria-label="유리의 진하기" />} />
              <Popover.Content align="end" title="유리의 진하기" description="이 사이트의 유리에 모두 적용됩니다.">
                <TintingSlider />
              </Popover.Content>
            </Popover.Root>
            <ButtonGroupItem
              icon={theme === "dark" ? <Sun /> : <Moon />}
              aria-label={theme === "dark" ? "밝은 테마로 바꾸기" : "어두운 테마로 바꾸기"}
              onClick={() => setMode(theme === "dark" ? "light" : "dark")}
            />
            <ButtonGroupItem icon={<Search />} aria-label="검색" aria-keyshortcuts="Meta+K Control+K" onClick={() => ui.open("search")} />
            <ButtonGroupItem className="header-menu" icon={<Menu />} aria-label="메뉴" onClick={() => ui.open("menu")} />
          </ButtonGroup>
        </div>
      </header>
      <SearchDialog />
      <MobileMenu section={section} slug={slug} />
    </>
  );
}
