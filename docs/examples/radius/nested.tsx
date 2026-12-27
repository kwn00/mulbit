import type { CSSProperties } from "react";
import { GlassSurface, Text } from "mulbit";

const pane = { "--corner": "var(--mulbit-radius-r8)", "--room": "var(--mulbit-dimension-x2)" } as CSSProperties;

export default function Nested() {
  return (
    <GlassSurface
      elevation="floating"
      style={{ ...pane, width: "min(100%, 300px)", padding: "var(--room)", borderRadius: "var(--corner)" }}
    >
      <img
        src="./bg/reef-night.webp"
        alt="빛이 스며드는 밤바다"
        style={{ display: "block", width: "100%", height: 176, objectFit: "cover", borderRadius: "calc(var(--corner) - var(--room))" }}
      />
      <div style={{ padding: "14px 14px 12px" }}>
        <Text as="p" weight="semibold" tone="onGlass">
          밤바다 다이빙
        </Text>
        <Text as="p" textStyle="t4" tone="onGlassMuted">
          8월 첫째 주, 성산 앞바다
        </Text>
      </div>
    </GlassSurface>
  );
}
