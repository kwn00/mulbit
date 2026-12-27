import { type ReactNode, useEffect, useRef, useState } from "react";
import { ActionButton } from "mulbit";
import { ArrowRight } from "../icons.tsx";
import { Install } from "../mdx/install.tsx";
import { PAGES } from "../manifest.ts";
import { Footer } from "../shell/footer.tsx";
import { FloatingLens } from "./lens.tsx";
import { MaterialLab } from "./material.tsx";
import { DialogTile, DockTile, HomeTile, PlayerTile, SearchTile, ToolsTile } from "./tiles.tsx";
import "./landing.css";

/** Rises into its place once, by moving only: a wrapper that fades would switch the glass in it off. */
function Rise({ children, className = "", ...props }: { children: ReactNode; className?: string; "data-mulbit-theme"?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || node.getBoundingClientRect().top < innerHeight) return;
    node.dataset.rise = "wait";
    const sight = new IntersectionObserver(
      ([record]) => {
        if (!record!.isIntersecting) return;
        node.dataset.rise = "done";
        sight.disconnect();
      },
      { threshold: 0.12 },
    );
    sight.observe(node);
    return () => sight.disconnect();
  }, []);
  return (
    <div ref={ref} className={className} {...props}>
      {children}
    </div>
  );
}

const picture = (name: string) => ({ backgroundImage: `url("./bg/${name}.webp")` });
const count = PAGES.filter((page) => page.section === "components" && page.slug !== "components").length;

export default function Landing() {
  const [small] = useState(() => innerWidth < 720);
  return (
    <main id="content" tabIndex={-1} className="landing">
      <section className="hero" data-mulbit-theme="dark">
        <div className="hero-water" style={picture("reef")} />
        <p className="hero-word" aria-hidden>
          Mulbit
        </p>
        <FloatingLens size={small ? 132 : 220} />
        <div className="hero-text">
          <h1>
            뒤가 비치고 휘어 보이는
            <br />
            유리로 만든 React 디자인시스템
          </h1>
          <div className="hero-actions">
            <ActionButton size="large" variant="neutralSolid" render={<a href="#installation" />}>
              시작하기
            </ActionButton>
            <ActionButton size="large" variant="clear" render={<a href="#components" />}>
              컴포넌트 {count}개 보기
            </ActionButton>
          </div>
        </div>
      </section>

      <section className="bento" aria-label="움직이는 예시">
        <Rise className="bento-dock" data-mulbit-theme="light" style={picture("dawn")}>
          <DockTile />
        </Rise>
        <Rise className="bento-home" data-mulbit-theme="dark" style={picture("dusk")}>
          <HomeTile />
        </Rise>
        <Rise className="bento-search" data-mulbit-theme="light" style={picture("leaf")}>
          <SearchTile />
        </Rise>
        <Rise className="bento-player" data-mulbit-theme="dark" style={picture("reef-night")}>
          <PlayerTile />
        </Rise>
        <Rise className="bento-dialog" data-mulbit-theme="light" style={picture("mist")}>
          <DialogTile />
        </Rise>
        <Rise className="bento-tools" data-mulbit-theme="light" style={picture("reef")}>
          <ToolsTile />
        </Rise>
      </section>

      <section className="band">
        <header>
          <h2>유리는 네 겹입니다</h2>
          <p>하나씩 꺼 보세요. 무엇이 유리를 유리답게 만드는지 알 수 있어요.</p>
        </header>
        <MaterialLab />
      </section>

      <section className="band rules">
        <header>
          <h2>예쁘기 전에 읽혀야 합니다</h2>
        </header>
        <div>
          <article>
            <strong>4.5:1</strong>
            <h3>뒤가 무엇이든 읽히는 글자</h3>
            <p>유리 위의 글자는 순검정부터 순백까지 어떤 배경에서도 대비 기준을 넘습니다. 토큰을 바꾸면 테스트가 다시 계산합니다.</p>
          </article>
          <article>
            <strong>0</strong>
            <h3>WebGL도, 배경 복사도 없이</h3>
            <p>브라우저의 배경 필터만 씁니다. 뒤에서 영상이 돌아가도 그대로 비칩니다. 굴절을 못 그리는 브라우저에서는 흐린 유리로 보입니다.</p>
          </article>
          <article>
            <strong>1</strong>
            <h3>떠 있는 것만 유리로</h3>
            <p>바, 메뉴, 버튼은 유리로 띄우고 읽을 내용은 종이처럼 둡니다. 유리 위에 유리는 스스로 평평해집니다.</p>
          </article>
        </div>
      </section>

      <section className="band start">
        <header>
          <h2>설치하고 한 줄이면 끝</h2>
          <p>스타일시트를 한 번 불러오고, 컴포넌트를 가져다 쓰세요.</p>
        </header>
        <Install />
        <pre className="start-code" tabIndex={0}>
          <code>{`import "mulbit/styles.css";
import { ActionButton } from "mulbit";

<ActionButton onClick={save}>저장하기</ActionButton>`}</code>
        </pre>
        <nav aria-label="다음으로">
          <a href="#installation">
            설치 방법 <ArrowRight />
          </a>
          <a href="#material">
            유리 재질 <ArrowRight />
          </a>
          <a href="#ai">
            AI와 함께 쓰기 <ArrowRight />
          </a>
        </nav>
      </section>
      <Footer />
    </main>
  );
}
