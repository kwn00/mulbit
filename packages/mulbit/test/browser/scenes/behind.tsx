import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";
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
 * Grounds that are hard to see, in a light page: `&show=rows|short|modal|stirred|box|cut`. `data-behind` says what the panes
 * in it are to be, and `run.mjs` looks whether they are. On `stirred` it brings the dark thing behind each pane first, one
 * after the other, by the change its row is named after, while a dot goes on moving elsewhere, or as many as `&dots=150`.
 */
const NIGHT = "#04101c";
const all: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
const pill: CSSProperties = { display: "inline-block", padding: "6px 14px" };
const Row = ({ is, style, children }: { is: "dark" | "light"; style?: CSSProperties; children: ReactNode }) => (
  <div data-behind={is} style={{ position: "relative", height: 48, padding: 8, background: "#fff", color: "#000", ...style }}>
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

const SHOWS = { rows: Rows, short: Short, modal: Modal, stirred: Stirred, box: Box, cut: Cut };
export default function Scene() {
  const Show = SHOWS[(new URLSearchParams(location.search).get("show") ?? "rows") as keyof typeof SHOWS];
  return <Show />;
}
