import { ScrollEdge, Text } from "@mulbit/react";

/** 바 아래로 지나가는 모습이 처음부터 보이게 조금 내려 둔다. */
const start = (list: HTMLElement | null) => list?.scrollTo(0, 48);

export default function Thumbnail() {
  return (
    <div ref={start} style={{ width: "100%", height: 132, borderRadius: 24, overflow: "hidden auto", scrollbarWidth: "none", isolation: "isolate", background: "var(--mulbit-color-bg-layer-default)" }}>
      <div style={{ position: "sticky", top: 0, zIndex: 1, padding: "12px 20px 6px" }}>
        <ScrollEdge />
        <Text textStyle="t6" weight="bold">
          물가 사진
        </Text>
      </div>
      <div style={{ display: "grid", gap: 12, padding: "4px 14px 14px" }}>
        <img src="./bg/leaf.webp" alt="" style={{ width: "100%", height: 110, borderRadius: 16, objectFit: "cover" }} />
        <img src="./bg/reef.webp" alt="" style={{ width: "100%", height: 110, borderRadius: 16, objectFit: "cover" }} />
      </div>
    </div>
  );
}
