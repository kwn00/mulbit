import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";
import { ActionButton } from "../../../src/components/action-button/index.ts";
import { Badge } from "../../../src/components/badge/index.ts";
import { BottomNavigation } from "../../../src/components/bottom-navigation/index.ts";
import { Card, CardHeader } from "../../../src/components/card/index.ts";
import { Chip } from "../../../src/components/chip/index.ts";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { HStack } from "../../../src/components/stack/index.ts";
import { CalendarIcon, SearchIcon, UserIcon } from "../../../src/icons.tsx";

/**
 * Grounds that are hard to see, in a light page: `&show=rows|short|modal`. `data-behind` says what the panes in it are
 * to be, and `run.mjs` looks whether they are.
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

export default function Scene() {
  const show = new URLSearchParams(location.search).get("show");
  return show === "short" ? <Short /> : show === "modal" ? <Modal /> : <Rows />;
}
