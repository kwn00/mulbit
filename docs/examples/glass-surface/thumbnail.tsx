import { GlassSurface, Text } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <GlassSurface material="thin" elevation="floating" style={{ display: "grid", alignContent: "end", width: 200, height: 120, padding: 18, borderRadius: 28 }}>
      <Text textStyle="t4" weight="semibold">
        태안 꽃지해변
      </Text>
      <Text textStyle="t10" weight="semibold">
        24°
      </Text>
    </GlassSurface>
  );
}
