import { GlassGroup, GlassGroupItem } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <GlassGroup spacing={26} elevation="bar" style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <GlassGroupItem style={{ width: 84, height: 84 }} />
      <GlassGroupItem style={{ width: 60, height: 60 }} />
      <GlassGroupItem style={{ width: 36, height: 36 }} />
    </GlassGroup>
  );
}
