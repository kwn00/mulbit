import { ActionButton, GlassSurface, Text } from "@mulbit/react";

export default function DontStack() {
  return (
    <div style={{ position: "relative", width: "min(100%, 270px)" }}>
      <GlassSurface material="regular" elevation="floating" style={{ height: 130, padding: 20 }}>
        <Text as="p" weight="semibold">
          파도 소리
        </Text>
      </GlassSurface>
      <GlassSurface material="regular" elevation="floating" style={{ position: "absolute", insetInline: 12, bottom: 12, padding: 12 }}>
        <Text textStyle="t4">30분 동안 들려줘요</Text>
      </GlassSurface>
      <ActionButton variant="glass" size="small" style={{ position: "absolute", right: 20, bottom: 18 }}>
        멈춤
      </ActionButton>
    </div>
  );
}
