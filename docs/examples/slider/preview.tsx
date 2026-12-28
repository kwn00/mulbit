import { GlassSurface, Slider, VStack } from "@mulbit/react";

export default function Preview() {
  return (
    <GlassSurface material="regular" elevation="floating" style={{ width: "min(100%, 340px)", padding: 24, borderRadius: 32 }}>
      <VStack gap="x6">
        <Slider label="파도 소리" defaultValue={64} showValue />
        <Slider label="빗소리" defaultValue={28} showValue />
      </VStack>
    </GlassSurface>
  );
}
