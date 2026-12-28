import { GlassSurface } from "@mulbit/react";

const KINDS = [
  { name: "굴절하는 유리", setting: {} },
  { name: "흐린 유리", setting: { "data-mulbit-refraction": "off" } },
  { name: "서리 낀 유리", setting: { "data-mulbit-transparency": "reduced" } },
  { name: "불투명한 면", setting: { "data-mulbit-transparency": "none" } },
];

export default function Compare() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 20 }}>
      {KINDS.map(({ name, setting }) => (
        <GlassSurface key={name} {...setting} elevation="floating" style={{ width: 144, height: 144, display: "grid", placeItems: "center", fontWeight: 600 }}>
          {name}
        </GlassSurface>
      ))}
    </div>
  );
}
