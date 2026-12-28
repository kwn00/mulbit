import { Text } from "@mulbit/react";

const tones = [
  ["neutral", "중립"],
  ["brand", "브랜드"],
  ["informative", "정보"],
  ["positive", "성공"],
  ["warning", "주의"],
  ["critical", "위험"],
];
const color = (name: string) => `var(--mulbit-color-${name})`;
const cell = { display: "grid", placeItems: "center", height: 52, borderRadius: "var(--mulbit-radius-r4)", fontWeight: 600 };

export default function Tones() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(52px, 96px) repeat(4, 1fr)", alignItems: "center", gap: 8, width: "min(100%, 640px)" }}>
      <span />
      {["solid", "weak", "fg", "stroke"].map((each) => (
        <Text key={each} textStyle="t3" tone="neutralMuted" align="center">
          {each}
        </Text>
      ))}
      {tones.map(([tone, name]) => (
        <div key={tone} style={{ display: "contents" }}>
          <Text textStyle="t4" weight="medium">
            {name}
          </Text>
          <span style={{ ...cell, color: color(`fg-on-${tone}-solid`), background: color(`bg-${tone}-solid`) }}>가</span>
          <span style={{ ...cell, color: color(tone === "neutral" ? "fg-neutral" : `fg-${tone}-contrast`), background: color(`bg-${tone}-weak`) }}>가</span>
          <span style={{ ...cell, color: color(`fg-${tone}`), background: color("bg-layer-default") }}>가</span>
          <span style={{ ...cell, boxShadow: `inset 0 0 0 1.5px ${color(tone === "neutral" ? "stroke-neutral-muted" : `stroke-${tone}-solid`)}` }} />
        </div>
      ))}
    </div>
  );
}
