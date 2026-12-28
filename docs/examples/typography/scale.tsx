import { Text, type TextProps } from "@mulbit/react";

const steps = [
  ["t13", 48],
  ["t12", 40],
  ["t11", 32],
  ["t10", 28],
  ["t9", 24],
  ["t8", 22],
  ["t7", 20],
  ["t6", 18],
  ["t5", 16],
  ["t4", 14],
  ["t3", 13],
  ["t2", 12],
  ["t1", 11],
] as const satisfies ReadonlyArray<readonly [TextProps["textStyle"], number]>;

export default function Scale() {
  return (
    <div style={{ display: "grid", gap: 14, width: "min(100%, 360px)" }}>
      {steps.map(([step, size]) => (
        <div key={step} style={{ display: "grid", gridTemplateColumns: "72px minmax(0, 1fr)", alignItems: "baseline" }}>
          <Text textStyle="t2" tone="neutralMuted" style={{ fontVariantNumeric: "tabular-nums" }}>
            {step} · {size}px
          </Text>
          <Text textStyle={step} weight={size >= 18 ? "bold" : "regular"}>
            물빛 아침
          </Text>
        </div>
      ))}
    </div>
  );
}
