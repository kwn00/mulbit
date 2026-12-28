import { GlassSurface, ProgressCircle, Text } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <GlassSurface
      material="regular"
      elevation="floating"
      style={{ display: "grid", justifyItems: "center", gap: 12, padding: "24px 32px 20px", borderRadius: 32 }}
    >
      <ProgressCircle value={68} />
      <Text textStyle="t4" weight="semibold">
        사진 올리는 중
      </Text>
    </GlassSurface>
  );
}
