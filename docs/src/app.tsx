import { type ComponentType, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { SnackbarRegion, TooltipProvider } from "@mulbit/react";
import { BY_SLUG, loadPage, type Page } from "./manifest.ts";
import { useRoute } from "./router.ts";
import { Footer } from "./shell/footer.tsx";
import { Header } from "./shell/header.tsx";
import { PageActions } from "./shell/page-actions.tsx";
import { PrevNext } from "./shell/prev-next.tsx";
import { Sidebar } from "./shell/sidebar.tsx";
import { Toc } from "./shell/toc.tsx";
import { NAV } from "./nav.ts";
import { useHotkeys } from "./shell/hotkeys.ts";

const Landing = lazy(() => import("./landing/landing.tsx"));

type Body = ComponentType<{ components?: Record<string, unknown> }>;
/** What the pages are made of comes with the first of them, as the start of the site needs none of it. */
let MDX: Record<string, unknown> = {};
const loaded = new Map<string, Body>();

/** The page that is read. Until the next one has come the last one stays, so that nothing flashes. */
function useBody(page: Page | undefined): { page: Page; Body: Body } | undefined {
  const [shown, setShown] = useState<{ page: Page; Body: Body }>();
  useEffect(() => {
    if (!page) return;
    const have = loaded.get(page.slug);
    if (have) return setShown({ page, Body: have });
    let wanted = true;
    void Promise.all([loadPage(page), import("./mdx/components.tsx")]).then(([module, elements]) => {
      MDX = elements.MDX;
      loaded.set(page.slug, module.default as Body);
      if (wanted) setShown({ page, Body: module.default as Body });
    });
    return () => {
      wanted = false;
    };
  }, [page]);
  return page ? shown : undefined;
}

const positions = new Map<string, number>();
let goesBack = false;
if (typeof window !== "undefined") {
  history.scrollRestoration = "manual";
  window.addEventListener("popstate", () => {
    goesBack = true;
  });
}

export function App() {
  const route = useRoute();
  const page = BY_SLUG.get(route.slug);
  const shown = useBody(page);
  const title = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  useHotkeys();

  useEffect(() => {
    document.title = page ? `${page.title} · Mulbit` : "Mulbit";
  }, [page]);

  useEffect(() => {
    const remember = () => positions.set(route.slug, scrollY);
    addEventListener("scroll", remember, { passive: true });
    return () => removeEventListener("scroll", remember);
  }, [route.slug]);

  const ready = route.slug === "home" || shown?.page.slug === route.slug || !page;
  useLayoutEffect(() => {
    if (!ready) return;
    const target = route.heading && document.getElementById(route.heading);
    // Links set the hash, which is a step in the history as well: only a step back restores the place.
    const back = goesBack && !target && !!positions.get(route.slug) && !clicked.current;
    if (target) target.scrollIntoView();
    else scrollTo({ top: (back && positions.get(route.slug)) || 0, behavior: "instant" });
    goesBack = false;
    clicked.current = false;
    if (!first.current && !target) title.current?.focus({ preventScroll: true });
    first.current = false;
  }, [route, ready]);

  const clicked = useRef(false);
  useEffect(() => {
    const click = (event: MouseEvent) => {
      if ((event.target as Element).closest?.('a[href^="#"]')) clicked.current = true;
    };
    addEventListener("click", click, true);
    return () => removeEventListener("click", click, true);
  }, []);

  const section = NAV.find((each) => each.id === (shown?.page ?? page)?.section);
  const overview = shown && (shown.page.slug === "components" || shown.page.slug === "foundations");

  return (
    <TooltipProvider>
      <a className="skip" href={`#${route.slug}--content`} onClick={(event) => {
        event.preventDefault();
        document.getElementById("content")?.focus();
      }}>
        본문으로 건너뛰기
      </a>
      {/* At once, and not when the page has come: whoever pressed a tab wants to see that it moves. */}
      <Header section={page?.section} slug={route.slug} />
      {route.slug === "home" ? (
        <Suspense fallback={<div style={{ minHeight: "100vh" }} />}>
          <Landing />
        </Suspense>
      ) : (
        <div className="shell" data-wide={overview || undefined}>
          {section && <Sidebar section={section} slug={route.slug} />}
          <main id="content" tabIndex={-1} className="page">
            {!page ? (
              <div className="missing">
                <h1 ref={title} tabIndex={-1}>페이지를 찾을 수 없어요</h1>
                <p>주소가 바뀌었거나 없는 페이지예요.</p>
                <a href="#components">컴포넌트 보기</a>
              </div>
            ) : (
              shown && (
                <article className="article" key={shown.page.slug}>
                  <header className="article-head">
                    <div className="article-top">
                      <span className="article-section">{shown.page.group ?? section?.title}</span>
                      <PageActions page={shown.page} />
                    </div>
                    <h1 ref={title} tabIndex={-1}>{shown.page.title}</h1>
                    <p className="lead">{shown.page.description}</p>
                  </header>
                  <div className="prose">
                    <shown.Body components={MDX} />
                  </div>
                  <PrevNext slug={shown.page.slug} />
                </article>
              )
            )}
            <Footer />
          </main>
          {shown && !overview && page && <Toc page={shown.page} />}
        </div>
      )}
      <SnackbarRegion />
    </TooltipProvider>
  );
}
