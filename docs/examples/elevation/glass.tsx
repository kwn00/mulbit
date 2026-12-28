import { GlassSurface, Text } from "@mulbit/react";

const heights = [
  ["flat", "다른 면에 붙은 것"],
  ["control", "버튼과 칩"],
  ["bar", "하단 바와 버튼 묶음"],
  ["floating", "메뉴와 Dialog"],
] as const;

export default function Glass() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 28, width: "min(100%, 660px)" }}>
      {heights.map(([elevation, use]) => (
        <GlassSurface key={elevation} elevation={elevation} style={{ display: "grid", alignContent: "end", height: 132, padding: 18 }}>
          <Text weight="semibold" tone="onGlass">
            {elevation}
          </Text>
          <Text textStyle="t3" tone="onGlass">
            {use}
          </Text>
        </GlassSurface>
      ))}
    </div>
  );
}
