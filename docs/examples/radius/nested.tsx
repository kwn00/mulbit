import { concentric, corners, GlassSurface, Text } from "@mulbit/react";

export default function Nested() {
  return (
    <GlassSurface material="thick" elevation="floating" shape="none" style={{ ...corners(32), width: "min(100%, 300px)", padding: 8 }}>
      <img
        src="./bg/reef-night.webp"
        alt="빛이 스며드는 밤바다"
        style={{ ...concentric(8), display: "block", width: "100%", height: 176, objectFit: "cover" }}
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
