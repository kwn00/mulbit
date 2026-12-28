import { GlassGroup, GlassGroupItem } from "@mulbit/react";

const drop = { display: "grid", placeItems: "center", width: 56, height: 56, fontWeight: 600 };

export default function Gap() {
  return (
    <GlassGroup spacing={20} role="group" aria-label="배율" style={{ display: "flex", gap: 34 }}>
      {["1x", "2x", "4x"].map((zoom) => (
        <GlassGroupItem key={zoom} render={<button type="button" />} style={drop}>
          {zoom}
        </GlassGroupItem>
      ))}
    </GlassGroup>
  );
}
