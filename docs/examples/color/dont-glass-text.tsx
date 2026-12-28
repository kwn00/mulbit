import { GlassSurface, Text } from "@mulbit/react";

export default function DontGlassText() {
  return (
    <GlassSurface material="thin" style={{ width: "min(100%, 260px)", padding: 20 }}>
      <Text as="p" textStyle="t6" weight="semibold">
        여름 노래 모음
      </Text>
      <p style={{ margin: 0, fontSize: 14, color: "var(--mulbit-color-fg-neutral-subtle)" }}>32곡, 1시간 58분</p>
    </GlassSurface>
  );
}
