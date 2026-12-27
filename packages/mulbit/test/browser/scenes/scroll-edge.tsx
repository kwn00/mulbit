import { type ReactNode, type RefObject, useEffect, useRef } from "react";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { ScrollEdge } from "../../../src/components/scroll-edge/index.ts";
import { TopNavigation } from "../../../src/components/top-navigation/index.ts";
import { MoreIcon, SearchIcon } from "../../../src/icons.tsx";

const words = "해 질 무렵 물가에 앉아 있으면 빛이 물결을 따라 천천히 흩어진다. 가까이 있는 것은 또렷하고 멀리 있는 것은 흐리다. ";
const names = ["가람", "나루", "다솜", "라온", "마루", "바다", "사랑", "아라", "자람", "차오", "하늘", "여울"];
const query = new URLSearchParams(location.search);
/** `&at=120` scrolls every frame that far, and `&photo=leaf` puts another picture in. */
const at = Number(query.get("at") ?? 150);
const photo = query.get("photo") ?? "leaf";

function Frame({ scrolled = at, children, bar }: { scrolled?: number; children: ReactNode; bar?: (scroller: RefObject<HTMLDivElement | null>) => ReactNode }) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => void scroller.current?.scrollTo(0, scrolled), [scrolled]);
  return (
    <div
      style={{ position: "relative", height: 460, borderRadius: 36, overflow: "clip", background: "var(--mulbit-color-bg-layer-default)", boxShadow: "0 0 0 1px #8883" }}
    >
      <div ref={scroller} tabIndex={0} style={{ height: "100%", overflow: "auto" }}>
        {children}
      </div>
      {bar?.(scroller)}
    </div>
  );
}
const Text = ({ lines = 3 }: { lines?: number }) => <p style={{ margin: "12px 16px", lineHeight: 1.6 }}>{words.repeat(lines)}</p>;
const Photo = ({ name = photo }: { name?: string }) => <div style={{ height: 260, background: `url(/${name}.webp) center/cover` }} />;
const bar = { title: "물가 산책", leading: <TopNavigation.BackButton />, trailing: <TopNavigation.IconButton icon={<MoreIcon />} aria-label="더 보기" /> };

function Table() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", fontSize: 14, padding: "0 12px" }}>
      {names.flatMap((name, row) =>
        [name, `3월 ${row + 3}일 오후`, `${row * 7 + 12}.4 MB`].map((cell, column) => (
          <span key={`${row}${column}`} style={{ padding: "9px 12px", background: row % 2 ? undefined : "var(--mulbit-color-bg-neutral-weak)" }}>
            {cell}
          </span>
        )),
      )}
    </div>
  );
}

export default function Scene() {
  return (
    <div style={{ padding: 16, display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))" }}>
      <Frame>
        <TopNavigation.Root {...bar} />
        <Text />
        <Photo />
        <Text lines={5} />
      </Frame>
      <Frame scrolled={at + 180}>
        <TopNavigation.Root {...bar} />
        <Text />
        <Photo />
        <Text lines={5} />
      </Frame>
      <Frame scrolled={64}>
        <TopNavigation.Root {...bar} title="문서" align="start" scrollEdge="hard" headingLevel={2}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", fontSize: 12, color: "var(--mulbit-color-fg-neutral-muted)" }}>
            <span>이름</span>
            <span>수정한 날</span>
            <span>크기</span>
          </div>
        </TopNavigation.Root>
        <Table />
        <Table />
      </Frame>
      <Frame
        bar={(scroller) => (
          <div style={{ position: "absolute", insetInline: 0, bottom: 0, zIndex: 1, padding: 16 }}>
            <ScrollEdge side="bottom" scroller={scroller} />
            <GlassSurface shape="pill" style={{ height: 48, display: "flex", alignItems: "center", gap: 8, paddingInline: 16 }}>
              <SearchIcon width={20} /> 찾기
            </GlassSurface>
          </div>
        )}
      >
        <Text />
        <Photo />
        <Text lines={5} />
      </Frame>
    </div>
  );
}
