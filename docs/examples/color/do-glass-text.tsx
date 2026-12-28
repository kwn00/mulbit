import { GlassSurface, Text } from "@mulbit/react";

export default function DoGlassText() {
  return (
    <GlassSurface material="thick" style={{ width: "min(100%, 260px)", padding: 20 }}>
      <Text as="p" textStyle="t6" weight="semibold">
        여름 노래 모음
      </Text>
      <Text as="p" textStyle="t4" tone="neutralMuted">
        32곡, 1시간 58분
      </Text>
    </GlassSurface>
  );
}
