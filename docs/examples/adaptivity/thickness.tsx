import { GlassSurface } from "@mulbit/react";

export default function Thickness() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 28 }}>
      {[44, 96, 240].map((size) => (
        <GlassSurface
          key={size}
          shape={size === 44 ? "pill" : "rounded"}
          elevation="bar"
          style={{ display: "grid", placeItems: "center", width: size === 240 ? 260 : size * 1.4, height: size }}
        >
          {size}
        </GlassSurface>
      ))}
    </div>
  );
}
