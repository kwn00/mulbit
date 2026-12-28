import { GlassSurface, Slider } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <GlassSurface material="regular" elevation="bar" style={{ width: 220, padding: 20, borderRadius: 28 }}>
      <Slider label="파도 소리" defaultValue={64} showValue />
    </GlassSurface>
  );
}
