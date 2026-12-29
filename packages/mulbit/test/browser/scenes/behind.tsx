import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ActionButton } from "../../../src/components/action-button/index.ts";
import { Badge } from "../../../src/components/badge/index.ts";
import { BottomNavigation } from "../../../src/components/bottom-navigation/index.ts";
import { Card, CardHeader } from "../../../src/components/card/index.ts";
import { Chip } from "../../../src/components/chip/index.ts";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { ScrollEdge } from "../../../src/components/scroll-edge/index.ts";
import { HStack } from "../../../src/components/stack/index.ts";
import { CalendarIcon, SearchIcon, UserIcon } from "../../../src/icons.tsx";

/**
 * Grounds that are hard to see, in a light page: `&show=rows|levels|folded|short|screen|modal|sticky|fixed|theme|stirred|shades|hero|comes|panel|rule|film|box|cut|parts|under|tile`. `data-behind` says what the panes
 * in it are to be, and `run.mjs` looks whether they are. On `stirred` it brings the dark thing behind each pane first, one
 * after the other, by the change its row is named after, while a dot goes on moving elsewhere, or as many as `&dots=150`.
 */
const NIGHT = "#04101c";
const all: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
const pill: CSSProperties = { display: "inline-block", padding: "6px 14px" };
const Row = ({ is, style, children, ...rest }: { is: "dark" | "light"; style?: CSSProperties; className?: string; children: ReactNode }) => (
  <div data-behind={is} {...rest} style={{ position: "relative", height: 48, padding: 8, background: "#fff", color: "#000", ...style }}>
    {children}
  </div>
);

/** Drawn once by the graphics card. Its pixels are gone after that, and as it has no alpha they are black. */
function Bright() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const gl = ref.current!.getContext("webgl", { alpha: false });
    gl?.clearColor(0.95, 0.95, 0.95, 1);
    gl?.clear(gl.COLOR_BUFFER_BIT);
  }, []);
  return <canvas ref={ref} style={all} />;
}

const Rows = () => (
  <>
    <Row is="dark" style={{ width: 200, overflowX: "auto", display: "flex", gap: 8, background: NIGHT }}>
      {["수영장", "바닷가 산책", "해 질 녘 물가"].map((name) => (
        <Chip key={name} variant="glass" style={{ flex: "none" }}>
          {name}
        </Chip>
      ))}
    </Row>
    <Row is="dark">
      <picture>
        <img src="/reef-night.webp" alt="" style={{ ...all, objectFit: "cover", pointerEvents: "none" }} />
      </picture>
      <div style={{ ...all, background: "rgb(0 0 0 / 0.6)", pointerEvents: "none" }} />
      <Badge variant="glass">라이브</Badge>
    </Row>
    <Row is="light" style={{ background: NIGHT, height: 130 }}>
      <Card>
        <CardHeader title="오늘의 모임" />
        <GlassSurface shape="pill" aria-hidden style={pill}>
          12명
        </GlassSurface>
      </Card>
    </Row>
    <Row is="light">
      <svg viewBox="0 0 400 48" preserveAspectRatio="none" style={all}>
        <image href="/mist.webp" width="400" height="48" preserveAspectRatio="xMidYMid slice" />
        <rect width="400" height="48" fill="#000" fillOpacity="0.06" />
      </svg>
      <GlassSurface shape="pill" style={{ ...pill, position: "relative" }}>
        안개
      </GlassSurface>
    </Row>
    <Row is="light">
      <Bright />
      <GlassSurface shape="pill" style={{ ...pill, position: "relative" }}>
        물결
      </GlassSurface>
    </Row>
    <Row is="light">
      <GlassSurface shape="pill" style={{ ...pill, pointerEvents: "none" }}>
        듣는 중
      </GlassSurface>
      <div style={{ ...all, background: "rgb(0 0 0 / 0.8)" }} />
    </Row>
    <Row is="light">
      <HStack data-mulbit-theme="dark">
        <ActionButton variant="glass" size="small">
          둘러보기
        </ActionButton>
      </HStack>
    </Row>
    <Row is="dark" style={{ background: NIGHT }}>
      <GlassSurface shape="pill" style={{ ...pill, visibility: "hidden" }}>
        올리면 보이는 버튼
      </GlassSurface>
      <GlassSurface shape="pill" style={{ ...pill, clipPath: "inset(0 100% 0 0)" }}>
        펼쳐지는 버튼
      </GlassSurface>
    </Row>
    <Row is="dark" style={{ background: `linear-gradient(90deg, ${NIGHT} 72px, #fff 72px)` }}>
      <GlassSurface shape="pill" style={{ ...pill, clipPath: "inset(0 50% 0 0)" }}>
        반만 보이는 이름
      </GlassSurface>
    </Row>
    <Row is="dark">
      <div inert data-mulbit-ground="dark" style={{ ...all, background: NIGHT, color: "#fff" }}>
        <p>가려진 본문</p>
      </div>
      <GlassSurface shape="pill" style={{ ...pill, position: "relative" }}>
        재생 중
      </GlassSurface>
    </Row>
  </>
);

const LEVELS: Record<string, CSSProperties> = {
  "will-change": { willChange: "transform" },
  contain: { contain: "paint" },
  mask: { maskImage: "linear-gradient(#000, #000)", WebkitMaskImage: "linear-gradient(#000, #000)" },
  sticky: { position: "sticky", top: 0 },
  blend: { mixBlendMode: "multiply" },
};
/** The dark thing has a `z-index`, and what it is in keeps that to itself. The pointer goes through the glass, or through what is dark. */
const Levels = () => (
  <>
    {Object.entries(LEVELS).map(([name, style], i) => (
      <Row key={name} is="dark">
        <div style={{ height: 48, background: "#fff", ...style }}>
          <div style={{ position: "relative", zIndex: 1, height: 48, background: NIGHT, pointerEvents: i % 2 ? "none" : undefined }} />
        </div>
        <GlassSurface shape="pill" style={{ ...pill, position: "absolute", left: 16, top: 16, pointerEvents: i % 2 ? undefined : "none" }}>
          {name}
        </GlassSurface>
      </Row>
    ))}
    <Row is="dark" style={{ display: "grid", justifyItems: "start" }}>
      <div style={{ ...all, zIndex: 1, background: NIGHT, pointerEvents: "none" }} />
      <GlassSurface shape="pill" style={{ ...pill, zIndex: 2 }}>
        grid
      </GlassSurface>
    </Row>
    {/* The shade of a card over its photo, neither of which any hit test tells of in the order they are drawn. */}
    <style>{`.shaded::after{content:"";position:absolute;inset:0;background:rgb(4 16 28 / 0.8)}`}</style>
    {["none", undefined].map((pointerEvents) => (
      <Row key={`${pointerEvents}`} is="dark" style={{ padding: 0 }}>
        <div className="shaded" style={{ ...all, pointerEvents: pointerEvents as "none" }}>
          <div style={{ ...all, background: "#fff", pointerEvents: "none" }} />
        </div>
        <GlassSurface shape="pill" style={{ ...pill, position: "absolute", left: 16, top: 12 }}>
          막을 씌운 사진
        </GlassSurface>
      </Row>
    ))}
    <Row is="light">
      <div style={{ height: 1 }} />
      <div style={{ ...all, background: NIGHT, pointerEvents: "none" }} />
      <div style={{ position: "relative", height: 48, background: "#fff" }}>
        <GlassSurface shape="pill" style={pill}>
          카드
        </GlassSurface>
      </div>
    </Row>
    <Row is="dark">
      {Array.from({ length: 41 }, (_, i) =>
        i === 20 ? <div key={i} data-mulbit-ground="dark" style={{ ...all, background: NIGHT, pointerEvents: "none" }} /> : <i key={i} />,
      )}
      <GlassSurface shape="pill" style={{ ...pill, position: "relative" }}>
        마흔한 개
      </GlassSurface>
    </Row>
  </>
);

const dark = `content:"";position:absolute;background:${NIGHT}`;
/** By class: what each has as a shade. The glass in it is at its left, and in some also at its right. */
const PARTS: Record<string, string> = {
  "is-half": `&::after{${dark};inset:0 50% 0 0}`,
  "is-two": `&::before{${dark};z-index:1;inset:0 50% 0 0}&::after{${dark};inset:0 0 0 50%}`,
  "is-layer": `&>.layer{pointer-events:none}&>.layer::before{${dark};inset:0}`,
  "is-flow": `&{padding:0!important}&>img{display:block;width:100%;height:48px}&::before{${dark};inset:0;pointer-events:none}`,
  "is-beside": `&>.beside::after{${dark};inset:0;z-index:1}&>.layer{pointer-events:none;background:#fff}`,
  "is-speck": `&::before{${dark};left:0;right:0;top:23px;height:1px}&::after{${dark};left:50px;top:16px;width:14px;height:14px}`,
  "is-gleam": `&{overflow:hidden}&::after{${dark};inset:0;transform:translateX(-50%)}`,
  "is-beneath": `&>.beside{background:#f3efe6}&>.beside::before{${dark};inset:0;z-index:-1}`,
};
/** What is dark in these is nowhere to be seen. */
const PALE = ["is-speck", "is-beneath"];
const WHITE = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='10'><rect width='80' height='10' fill='white'/></svg>";
const At = ({ side, is, children }: { side: "left" | "right"; is: "dark" | "light"; children: ReactNode }) => (
  <div data-behind={is} style={{ position: "absolute", zIndex: 2, [side]: 16, top: 8, pointerEvents: "auto" }}>
    <GlassSurface shape="pill" style={pill}>
      {children}
    </GlassSurface>
  </div>
);
/** Shades over a part, two of them and one on a layer that the pointer goes through, drawings that it goes through, and rows of tables. */
const Parts = () => (
  <>
    <style>{Object.entries(PARTS).map(([name, css]) => `.${name}{${css}}`).join("")}</style>
    {Object.keys(PARTS).map((name) => {
      const layer = <div className="layer" style={all} />;
      const left = <At side="left" is={PALE.includes(name) ? "light" : "dark"}>{name}</At>;
      return (
        <Row key={name} is="dark" style={{ width: 340 }} className={name}>
          {name === "is-flow" && <img src={WHITE} alt="" />}
          {["is-beside", "is-beneath"].includes(name) && <div className="beside" style={all} />}
          {name === "is-layer" ? <div className="layer" style={all}>{left}</div> : layer}
          {name !== "is-layer" && left}
          {["is-half", "is-two", "is-gleam"].includes(name) && <At side="right" is={name === "is-two" ? "dark" : "light"}>{`${name}, right`}</At>}
        </Row>
      );
    })}
    <Row is="dark" style={{ width: 340 }}>
      <svg aria-hidden viewBox="0 0 10 10" preserveAspectRatio="none" style={{ ...all, pointerEvents: "none" }}>
        <defs>
          <rect width="10" height="10" fill="#fff" />
        </defs>
        <g fill={NIGHT}>
          <path d="M0 0H4L6 10H0Z" />
        </g>
      </svg>
      <At side="left" is="dark">drawing</At>
      <At side="right" is="light">drawing, right</At>
    </Row>
    {/* Pale, however many dark waves lie over each other in it. */}
    <Row is="light" style={{ width: 340 }}>
      <svg aria-hidden viewBox="0 0 10 10" preserveAspectRatio="none" fill={NIGHT} style={{ ...all, opacity: 0.4, pointerEvents: "none" }}>
        {[10, 9, 8, 7].map((deep) => <path key={deep} d={`M0 0H10V${deep}Q5 ${deep + 1} 0 ${deep}Z`} />)}
      </svg>
      <At side="left" is="light">faded waves</At>
    </Row>
    {["tr", "tbody", "colgroup"].map((name) => {
      const on = (part: string) => ({ background: part === name ? NIGHT : undefined });
      return (
        <table key={name} style={{ width: 356, height: 64, borderSpacing: 0, background: "#fff" }}>
          <colgroup style={on("colgroup")}>
            <col />
          </colgroup>
          <tbody style={on("tbody")}>
            <tr style={on("tr")}>
              <td style={{ position: "relative" }}>
                <At side="left" is="dark">{name}</At>
              </td>
            </tr>
          </tbody>
        </table>
      );
    })}
  </>
);

/** The background of the page is the shade of its body, which stays where it is. */
const Under = () => (
  <main data-behind="dark" style={{ height: 1600 }}>
    <style>{`body{position:relative}body::before{content:"";position:fixed;z-index:-1;inset:0;background:${NIGHT}}`}</style>
    <GlassSurface shape="pill" style={{ ...pill, position: "absolute", left: 40, top: 900 }}>
      12명
    </GlassSurface>
  </main>
);

/** A tile whose button is only there under the pointer, with a cover that can be another one by then. `&shade` gives it a shade with the button. */
function Tile() {
  const [isNight, setIsNight] = useState(false);
  return (
    <main style={{ minHeight: "100vh", background: "#fff" }}>
      <style>{`.play{visibility:hidden}.tile:hover .play{visibility:visible}[data-shade].tile:hover{background:${NIGHT}!important}`}</style>
      <div className="tile" data-shade={new URLSearchParams(location.search).has("shade") ? "" : undefined} style={{ position: "relative", height: 180, background: isNight ? NIGHT : "#f3efe6" }}>
        <div className="play" style={{ position: "absolute", left: 20, top: 120 }}>
          <ActionButton variant="glass">재생</ActionButton>
        </div>
      </div>
      <button style={{ marginTop: 80 }} onClick={() => setIsNight(!isNight)}>
        다음 곡
      </button>
    </main>
  );
}

/** Dark pictures that are folded away over a white ground, where the glass is. */
function Folded() {
  const photo = <div style={{ width: 380, height: 80, background: NIGHT, pointerEvents: "none" }} />;
  const FOLDS: Record<string, ReactNode> = {
    height: <div style={{ height: 0, overflow: "hidden" }}>{photo}</div>,
    grid: (
      <div style={{ display: "grid", gridTemplateRows: "0fr" }}>
        <div style={{ overflow: "hidden", minHeight: 0 }}>{photo}</div>
      </div>
    ),
    side: <aside style={{ position: "absolute", width: 0, overflow: "hidden" }}>{photo}</aside>,
    "clip-path": <div style={{ ...all, background: NIGHT, pointerEvents: "none", clipPath: "circle(0% at 100% 0)" }} />,
    until: (
      <div style={{ position: "absolute", contentVisibility: "hidden" } as CSSProperties}>
        {photo}
      </div>
    ),
    details: (
      <details style={{ position: "absolute", left: 200 }}>
        <summary>사진 보기</summary>
        <div style={{ position: "absolute", left: -200, top: -8, width: 400, height: 64, background: NIGHT, pointerEvents: "none" }} />
      </details>
    ),
  };
  return Object.entries(FOLDS).map(([name, fold]) => (
    <Row key={name} is="light" style={{ background: "none" }}>
      {fold}
      <GlassSurface shape="pill" style={{ ...pill, position: "relative" }}>
        {name}
      </GlassSurface>
    </Row>
  ));
}

/** The background is that of the page itself, which then fills the screen. */
const Screen = () => (
  <main data-behind="dark">
    <style>{`body{background:${NIGHT}!important}`}</style>
    <GlassSurface shape="pill" style={pill}>
      12명
    </GlassSurface>
    <button onClick={() => void document.documentElement.requestFullscreen()}>전체 화면</button>
  </main>
);

/** Glass that scrolls with the page, and comes to lie over what stays at its top. */
const Sticky = () => (
  <main style={{ position: "relative", height: 2400, background: "#fff" }}>
    <div style={{ position: "sticky", top: 0, height: 260, background: NIGHT }} />
    <GlassSurface shape="pill" style={{ ...pill, position: "absolute", left: 40, top: 500 }}>
      500번
    </GlassSurface>
  </main>
);

/** The same the other way round: what is dark passes between a pane and a background that both stay where they are. */
const Fixed = () => (
  <>
    <div style={{ position: "fixed", inset: 0, background: "#fff" }} />
    <div style={{ height: 700 }} />
    <div style={{ position: "relative", height: 260, background: NIGHT }} />
    <div style={{ height: 900 }} />
    <GlassSurface shape="pill" style={{ ...pill, position: "fixed", left: 40, top: 480 }}>
      위로
    </GlassSurface>
  </>
);

const SHADES: Record<string, string> = {
  after: "&:hover::after{content:'';position:absolute;inset:0;background:#04101c}",
  display: "& > i{display:none}&:hover > i{display:block}",
  visibility: "& > i{visibility:hidden}&:hover > i{visibility:visible}",
};
/** Cards that get a shade as soon as the pointer is on them. Nothing tells of it but a link or a glass button there. */
const Shades = () => (
  <main style={{ minHeight: "100vh", padding: 8, background: "#fff" }}>
    <style>{`${Object.entries(SHADES).map(([name, css]) => `[data-shade=${name}]{${css}}`).join("")}a{transition:color .15s}a:hover{color:#c06}`}</style>
    {Object.keys(SHADES).map((name) =>
      [0, 1].map((i) => (
        <div key={i} data-shade={name} style={{ position: "relative", height: 60, marginTop: 8, overflow: "hidden" }}>
          {name !== "after" && <i style={{ ...all, background: NIGHT }} />}
          <HStack gap="x4" style={{ position: "relative", zIndex: 1, padding: 8 }}>
            {name === "display" ? (
              <ActionButton variant="glass" size="small">
                담기
              </ActionButton>
            ) : (
              <a href="#more">더 보기</a>
            )}
            <GlassSurface shape="pill" data-beside style={pill}>
              12명
            </GlassSurface>
          </HStack>
        </div>
      )),
    )}
  </main>
);

/** A large card that fills most of the window, such as a player. The pointer is on one button of it, and beside it lies more glass. */
const Hero = () => (
  <main style={{ minHeight: "100vh", background: "#fff" }}>
    <style>{`[data-shade]{${SHADES.display}}`}</style>
    <div data-shade="a large card" style={{ position: "relative", height: 560, overflow: "hidden", background: "#f4f1ea" }}>
      <i style={{ ...all, background: NIGHT }} />
      <ActionButton variant="glass" style={{ position: "absolute", left: 16, bottom: 16 }}>
        재생
      </ActionButton>
      <GlassSurface shape="pill" data-beside style={{ ...pill, position: "absolute", left: 16, top: 16 }}>
        3분 12초
      </GlassSurface>
    </div>
  </main>
);

/** Glass that comes with the shade it lies on, each hidden for itself, and a button over the page that comes back elsewhere. */
function Comes() {
  const [far, setFar] = useState(false);
  useEffect(() => {
    const look = () => setFar(scrollY > 100 && !(scrollY > 500 && scrollY < 900));
    addEventListener("scroll", look);
    return () => removeEventListener("scroll", look);
  }, []);
  return (
    <main style={{ background: "#fff" }}>
      <style>{`.shade{opacity:0;transition:opacity .2s}.play,.up{visibility:hidden;opacity:0;transition:opacity .2s,visibility .2s}
        .photo:hover :is(.shade,.play),.up.is-far{visibility:visible;opacity:1}`}</style>
      <div className="photo" style={{ position: "relative", height: 240, background: "linear-gradient(#f4f8f9,#dcebf0)" }}>
        <i className="shade" style={{ ...all, background: "rgb(4 16 28 / 0.75)" }} />
        <ActionButton variant="glass" className="play" style={{ position: "absolute", left: 20, top: 170 }}>
          재생
        </ActionButton>
      </div>
      <div style={{ height: 1000 }} />
      <div style={{ height: 1600, background: NIGHT }} />
      <ActionButton variant="glass" className={far ? "up is-far" : "up"} style={{ position: "fixed", right: 20, bottom: 20 }}>
        맨 위로
      </ActionButton>
    </main>
  );
}

/** A dark viewer over a light page, which is there all the time and hidden. */
function Panel() {
  const [open, setOpen] = useState(false);
  return (
    <main style={{ minHeight: "100vh", background: "#fff" }}>
      <button onClick={() => setOpen(!open)}>사진 보기</button>
      <style>{".viewer{visibility:hidden;opacity:0;transition:opacity .25s,visibility .25s}.viewer.is-open{visibility:visible;opacity:1}"}</style>
      <div className={open ? "viewer is-open" : "viewer"} style={{ position: "fixed", inset: "60px 0 0", background: NIGHT }}>
        <GlassSurface shape="pill" style={{ ...pill, margin: 20 }}>
          1 / 12
        </GlassSurface>
      </div>
    </main>
  );
}

/** What is dark is brought by a rule of the page that goes by an attribute of something else. */
function Rule() {
  const [chosen, setChosen] = useState(0);
  return (
    <main role="tablist" aria-label="보기" style={{ minHeight: "100vh", background: "#fff" }}>
      <style>{"[data-dark]{display:none}[role=tab][data-night][aria-selected=true] ~ [data-dark]{display:block}"}</style>
      {["낮", "밤", "아침", "새벽"].map((name, i) => (
        <button key={name} role="tab" aria-selected={i === chosen} data-night={i % 2 ? "" : undefined} onClick={() => setChosen(i)}>
          {name}
        </button>
      ))}
      <div data-dark style={{ position: "fixed", inset: "60px 0 0", background: NIGHT }} />
      <GlassSurface shape="pill" style={{ ...pill, position: "fixed", left: 40, top: 120 }}>
        물가
      </GlassSurface>
    </main>
  );
}

/** Glass over a canvas that goes on being painted, in a page that goes over into another view. */
function Film() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const page = useRef<HTMLElement>(null);
  useEffect(() => {
    const brush = canvas.current!.getContext("2d")!;
    let id = requestAnimationFrame(function step(now) {
      brush.fillStyle = now % 200 < 100 ? "#fff" : "#fefefe";
      brush.fillRect(0, 0, 60, 60);
      id = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
  }, []);
  const go = async () => {
    await document.startViewTransition(() => {}).finished;
    setTimeout(() => (page.current!.style.background = NIGHT), 300);
  };
  return (
    <main ref={page} style={{ position: "relative", minHeight: "100vh", background: "#fff" }}>
      <style>{"::view-transition-group(root),::view-transition-old(root),::view-transition-new(root){animation-duration:1.3s}"}</style>
      <canvas ref={canvas} width={60} height={60} style={{ position: "absolute", left: 0, top: 60 }} />
      <button onClick={() => void go()}>다음</button>
      {[20, 200].map((left) => (
        <GlassSurface key={left} shape="pill" style={{ ...pill, position: "absolute", left, top: 70 }}>
          물결
        </GlassSurface>
      ))}
    </main>
  );
}

/** A dark page under a bar, and `&new` for what else is there once it has become light. */
function Theme() {
  const [isLight, setIsLight] = useState(false);
  const change = () => {
    document.documentElement.dataset.mulbitTheme = "light";
    flushSync(() => setIsLight(true));
  };
  return (
    <main key={String(isLight && new URLSearchParams(location.search).has("new"))} style={{ minHeight: 1500, background: isLight ? "#fff" : NIGHT }}>
      <style>{"::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation-duration:3s}"}</style>
      <header style={{ position: "sticky", top: 0, height: 60 }}>
        <ScrollEdge />
        <button style={{ position: "relative" }} onClick={() => void document.startViewTransition(change)}>
          밝게
        </button>
      </header>
    </main>
  );
}

/** The page ends before the window does, and its background is fixed. */
const Short = () => (
  <main data-behind="dark" style={{ color: "#fff" }}>
    <div style={{ position: "fixed", inset: 0, zIndex: -1, pointerEvents: "none", background: NIGHT }} />
    <p style={{ margin: 0, padding: 20 }}>본문이 짧은 페이지예요.</p>
    <BottomNavigation.Root aria-label="화면" defaultValue="home">
      <BottomNavigation.Item value="home" icon={<SearchIcon />}>
        둘러보기
      </BottomNavigation.Item>
      <BottomNavigation.Item value="trips" icon={<CalendarIcon />}>
        여행
      </BottomNavigation.Item>
      <BottomNavigation.Item value="me" icon={<UserIcon />}>
        나
      </BottomNavigation.Item>
    </BottomNavigation.Root>
  </main>
);

function Modal() {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);
  return (
    <main style={{ minHeight: "100vh", background: "#fff" }}>
      <style>{"dialog{border:0;padding:0;background:none;width:300px;height:200px}dialog::backdrop{background:#000d}"}</style>
      <dialog ref={dialog} data-behind="dark" aria-label="사진">
        <GlassSurface shape="pill" style={pill}>
          닫기
        </GlassSurface>
      </dialog>
    </main>
  );
}

const STIRS: Record<string, CSSProperties> = {
  transform: { background: NIGHT, transform: "translateY(-60px)" },
  "left and top": { background: NIGHT, left: -600, top: -60 },
  slide: { background: NIGHT, transform: "translateY(-60px)", transition: "transform 0.3s" },
  colour: { color: "#fff" },
  mood: {},
  class: {},
  bar: { background: "#fff" },
  height: { position: "static", height: 48 },
  hover: {},
  view: { background: "#fff" },
};
function Stirred() {
  const dots = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let id = requestAnimationFrame(function step(now) {
      for (const dot of dots.current!.children) (dot as HTMLElement).style.transform = `translateX(${20 * Math.sin(now / 300)}px)`;
      id = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <main style={{ minHeight: "100vh", background: "#fff" }}>
      <style>{`[data-stir=colour] > i{background:currentColor}[data-stir=mood]{background:#fff}:is([data-mood=night],.is-night,[data-stir=hover]:hover)[data-stir]{background:${NIGHT}}[data-stir=hover]>i{left:80%!important;width:20%!important;background:#ccc;transition:transform .2s}[data-stir=hover]:hover>i{transform:scale(1.04)}`}</style>
      {Object.entries(STIRS).map(([name, style]) => {
        const pane = (
          <GlassSurface shape="pill" style={{ ...pill, position: "absolute", left: 8, top: 8 }}>
            {name}
          </GlassSurface>
        );
        return (
          <Row key={name} is="dark" style={{ overflow: "hidden" }}>
            <div data-stir={name} style={{ ...all, ...style }}>
              {name === "bar" ? <ScrollEdge /> : <i style={all} />}
              {name === "bar" && pane}
            </div>
            {name === "height" && <div style={{ height: 48, background: NIGHT }} />}
            {name !== "bar" && pane}
          </Row>
        );
      })}
      <div ref={dots} style={{ position: "fixed", right: 40, bottom: 20 }}>
        {Array.from({ length: Number(new URLSearchParams(location.search).get("dots") ?? 1) }, (_, i) => (
          <i key={i} style={{ position: "absolute", right: 0, bottom: 0, width: 12, height: 12, background: "#38a" }} />
        ))}
      </div>
    </main>
  );
}

/** Dark pictures in a box that scrolls, and a row in it that scrolls sideways. */
const Box = ({ around, row }: { around?: CSSProperties; row?: CSSProperties }) => (
  <div style={around}>
    <div data-box style={{ height: "100vh", overflow: "auto", background: "#fff" }}>
      <div style={{ width: 300, ...row }}>
        <div data-box style={{ display: "flex", gap: 8, padding: 8, overflowX: "auto", background: NIGHT }}>
          {Array.from({ length: 24 }, (_, i) => (
            <GlassSurface key={i} material="thin" shape="pill" style={{ ...pill, flex: "none" }}>
              {`물길 ${i + 1}`}
            </GlassSurface>
          ))}
        </div>
      </div>
      {Array.from({ length: 24 }, (_, i) => (
        <div key={i} style={{ position: "relative", height: 300, marginTop: 20, background: NIGHT }}>
          <GlassSurface material="thin" shape="pill" style={{ ...pill, position: "absolute", left: 20, top: 40 }}>
            {`답글 ${i + 1}`}
          </GlassSurface>
        </div>
      ))}
    </div>
  </div>
);
/** The same in boxes that cut them off and do not scroll themselves, past which no observer looks ahead. */
const Cut = () => <Box around={{ overflow: "clip" }} row={{ contain: "paint" }} />;

const SHOWS = { rows: Rows, levels: Levels, folded: Folded, short: Short, screen: Screen, modal: Modal, sticky: Sticky, fixed: Fixed, theme: Theme, stirred: Stirred, shades: Shades, hero: Hero, comes: Comes, panel: Panel, rule: Rule, film: Film, box: Box, cut: Cut, parts: Parts, under: Under, tile: Tile };
export default function Scene() {
  const Show = SHOWS[(new URLSearchParams(location.search).get("show") ?? "rows") as keyof typeof SHOWS];
  return <Show />;
}
