import { GlassSurface, Text } from "@mulbit/react";

const photo = (name: string) => ({ flex: "1 1 90px", height: 200, borderRadius: 24, background: `url("./bg/${name}.webp") center / cover` });

function Note({ ambient }: { ambient: boolean }) {
  return (
    <GlassSurface ambient={ambient} material="thick" elevation="bar" style={{ flex: "0 0 150px", height: 240, padding: 20 }}>
      <Text as="p" weight="semibold">
        {ambient ? "켬" : "끔"}
      </Text>
      <Text as="p" textStyle="t4" tone="onGlassMuted">
        {ambient ? "옆의 색이 번져요" : "바로 뒤만 비쳐요"}
      </Text>
    </GlassSurface>
  );
}

export default function Ambient() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, width: "min(100%, 720px)" }}>
      <div style={photo("leaf")} />
      <Note ambient />
      <div style={photo("dusk")} />
      <Note ambient={false} />
      <div style={photo("dawn")} />
    </div>
  );
}
