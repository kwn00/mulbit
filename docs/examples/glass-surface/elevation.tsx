import { GlassSurface } from "@mulbit/react";

export default function Elevation() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 28 }}>
      {(["flat", "control", "bar", "floating"] as const).map((elevation) => (
        <GlassSurface key={elevation} elevation={elevation} style={{ display: "grid", placeItems: "center", width: 132, height: 96 }}>
          {elevation}
        </GlassSurface>
      ))}
    </div>
  );
}
