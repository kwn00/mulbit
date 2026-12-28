import { GlassSurface, ProgressCircle, Text } from "@mulbit/react";

export default function Preview() {
  return (
    <GlassSurface
      material="regular"
      elevation="floating"
      style={{ display: "grid", justifyItems: "center", gap: 14, padding: "28px 32px 24px", borderRadius: 36 }}
    >
      <ProgressCircle aria-labelledby="preview-state" />
      <Text id="preview-state" weight="semibold">
        사진을 다듬는 중
      </Text>
    </GlassSurface>
  );
}
