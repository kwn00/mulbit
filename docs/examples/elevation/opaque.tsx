import { Text } from "@mulbit/react";

const heights = [
  ["s1", "카드"],
  ["s2", "떠 있는 면"],
  ["s3", "가장 높은 면"],
];

export default function Opaque() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 32, width: "min(100%, 560px)" }}>
      {heights.map(([step, use]) => (
        <div
          key={step}
          style={{
            display: "grid",
            alignContent: "end",
            height: 132,
            padding: 18,
            borderRadius: "var(--mulbit-radius-r6)",
            background: "var(--mulbit-color-bg-layer-floating)",
            boxShadow: `var(--mulbit-shadow-${step})`,
          }}
        >
          <Text weight="semibold">{step}</Text>
          <Text textStyle="t3" tone="neutralMuted">
            {use}
          </Text>
        </div>
      ))}
    </div>
  );
}
