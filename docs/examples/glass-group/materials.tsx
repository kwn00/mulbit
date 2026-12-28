import { GlassGroup, GlassGroupItem } from "@mulbit/react";

const drop = { display: "grid", placeItems: "center", width: 52, height: 52, fontWeight: 600 };

export default function Materials() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 28 }}>
      {(["thin", "regular", "thick", "brand"] as const).map((material) => (
        <GlassGroup key={material} material={material} spacing={14} style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <GlassGroupItem style={{ ...drop, width: 104 }}>{material}</GlassGroupItem>
          <GlassGroupItem style={drop}>1</GlassGroupItem>
        </GlassGroup>
      ))}
    </div>
  );
}
