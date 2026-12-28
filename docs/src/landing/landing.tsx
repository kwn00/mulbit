import { type CSSProperties, lazy, type ReactNode, Suspense, useEffect, useRef, useState } from "react";
import { ActionButton, ThemeScope } from "@mulbit/react";
import { ArrowRight } from "../icons.tsx";
import { Install, Run } from "../mdx/install.tsx";
import { PAGES } from "../manifest.ts";
import { Footer } from "../shell/footer.tsx";
import { FloatingLens } from "./lens.tsx";
import "./landing.css";

/** What is below the first picture comes in a script of its own. */
const pieces = () => import("./pieces/index.ts");
const piece = (name: keyof Awaited<ReturnType<typeof pieces>>) => lazy(async () => ({ default: (await pieces())[name] }));
const Music = piece("Music");
const Knobs = piece("Knobs");
const Drops = piece("Drops");
const More = piece("More");
const Library = piece("Library");
const Photos = piece("Photos");
const Tint = piece("Tint");

const picture = (name: string): CSSProperties => ({ backgroundImage: `url("./bg/${name}.webp")` });
const count = PAGES.filter((page) => page.section === "components" && page.slug !== "components").length;

interface PieceProps {
  /** Its place in the grid. */
  area: string;
  title: string;
  text: string;
  /** The picture it lies on, and whether glass on it is dark. */
  bg?: string;
  children: ReactNode;
}

/** Something to touch, with two short lines under it. It is not run before it comes near. */
function Piece({ area, title, text, bg, children }: PieceProps) {
  const ref = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const sight = new IntersectionObserver(
      ([record]) => {
        if (!record!.isIntersecting) return;
        setNear(true);
        sight.disconnect();
      },
      { rootMargin: "500px" },
    );
    sight.observe(ref.current!);
    return () => sight.disconnect();
  }, []);
  return (
    <figure ref={ref} className={`figure figure-${area}`}>
      <ThemeScope className="piece" theme={bg ? "light" : undefined} style={bg && near ? picture(bg) : undefined}>
        {near && <Suspense fallback={null}>{children}</Suspense>}
      </ThemeScope>
      <figcaption>
        <h3>{title}</h3>
        <p>{text}</p>
      </figcaption>
    </figure>
  );
}

export default function Landing() {
  const [small] = useState(() => innerWidth < 720);
  return (
    <main id="content" tabIndex={-1} className="landing">
      <section className="hero" data-mulbit-theme="dark">
        <div className="hero-water" style={picture("reef")} />
        <p className="hero-word" aria-hidden>
          Mulbit
        </p>
        <FloatingLens size={small ? 150 : 260} />
        <div className="hero-text">
          <h1>
            뒤가 비치고 휘어 보이는
            <br />
            유리로 만든 React 디자인시스템
          </h1>
          <div className="hero-actions">
            {/* The black one: white glass is grey over water as dark as this. */}
            <ActionButton size="large" variant="neutralSolid" data-mulbit-theme="light" render={<a href="#installation" />}>
              시작하기
            </ActionButton>
            <ActionButton size="large" variant="glass" render={<a href="#components" />}>
              컴포넌트 {count}개
            </ActionButton>
          </div>
        </div>
      </section>

      <section className="pieces" aria-labelledby="pieces-title">
        <h2 id="pieces-title" className="sr">
          만져 보는 유리
        </h2>
        <Piece area="music" title="아래가 비치는 바" text="내리면 작아지고, 올리면 돌아옵니다.">
          <Music />
        </Piece>
        <Piece area="knobs" title="손에 들리는 손잡이" text="누르고 있으면 렌즈가 됩니다. 그대로 끌어 보세요.">
          <Knobs />
        </Piece>
        <Piece area="drops" title="떨어지는 물방울" text="버튼에서 나왔다가 다시 들어갑니다." bg="leaf">
          <Drops />
        </Piece>
        <Piece area="more" title="버튼에서 자라는 메뉴" text="닫으면 버튼으로 돌아갑니다." bg="mist">
          <More />
        </Piece>
        <Piece area="library" title="옆의 색이 번지는 사이드바" text="그림이 유리 아래로 지나갑니다. 옆으로 밀어 보세요.">
          <Library />
        </Piece>
        <Piece area="photos" title="밤에는 어두워지는 유리" text="버튼은 저마다 제 아래를 보고 바뀝니다.">
          <Photos />
        </Piece>
        <Piece area="tint" title="읽는 사람이 정하는 진하기" text="이 사이트의 유리가 모두 바뀝니다.">
          <Tint />
        </Piece>
      </section>

      <section className="band rules" aria-labelledby="rules-title">
        <header>
          <h2 id="rules-title">비쳐도 읽힙니다</h2>
        </header>
        <div>
          <article>
            <strong>4.5:1</strong>
            <h3>뒤가 무엇이든 읽히는 글자</h3>
            <p>유리에 쓰는 기본 글자색은 뒤가 검정이든 흰색이든 이 대비를 지킵니다. 테스트가 배경색 1,728가지에서 확인합니다.</p>
          </article>
          <article>
            <strong>0</strong>
            <h3>WebGL도, 화면 캡처도 없이</h3>
            <p>브라우저의 필터만 씁니다. 손잡이와 물방울은 Safari에서도 휘고, 떠 있는 바와 메뉴는 Chromium 계열에서 휘어 보입니다.</p>
          </article>
          <article>
            <strong>1</strong>
            <h3>떠 있는 한 겹만 유리로</h3>
            <p>바, 메뉴, 버튼은 유리로 띄우고 읽을 내용은 종이처럼 둡니다. 유리 위의 유리는 스스로 평평해집니다.</p>
          </article>
        </div>
      </section>

      <section className="band start" aria-labelledby="start-title">
        <header>
          <h2 id="start-title">한 줄 설치하고, 한 줄 불러오기</h2>
        </header>
        <Install />
        <pre className="start-code" tabIndex={0}>
          <code>{`import "@mulbit/react/styles.css";
import { ActionButton } from "@mulbit/react";

<ActionButton onClick={save}>저장하기</ActionButton>`}</code>
        </pre>
        <div className="start-skill">
          <h3>AI 코딩 도구에는 스킬 한 줄</h3>
          <p>어디에 유리를 쓰고 어떤 컴포넌트를 고를지 도구가 알고 만듭니다.</p>
          <Run line="skills add kwn00/mulbit" />
        </div>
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
