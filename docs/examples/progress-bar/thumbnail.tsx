import { GlassSurface, ProgressBar } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <GlassSurface material="regular" elevation="floating" style={{ width: 248, padding: "20px 22px 24px", borderRadius: 28 }}>
      <ProgressBar label="휴가 사진" value={64} showValue />
    </GlassSurface>
  );
}
