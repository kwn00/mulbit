import { GlassSurface, Text } from "@mulbit/react";

const steps = [
  ["r1", 4],
  ["r1_5", 6],
  ["r2", 8],
  ["r2_5", 10],
  ["r3", 12],
  ["r4", 16],
  ["r5", 20],
  ["r6", 24],
  ["r7", 28],
  ["r8", 32],
  ["full", "∞"],
] as const;

export default function Scale() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16, maxWidth: 640 }}>
      {steps.map(([step, size]) => (
        <GlassSurface
          key={step}
          shape="none"
          elevation="bar"
          style={{ display: "grid", placeContent: "center", width: 88, height: 88, borderRadius: `var(--mulbit-radius-${step})`, textAlign: "center" }}
        >
          <Text weight="semibold" tone="onGlass">
            {step}
          </Text>
          <Text textStyle="t3" tone="onGlass">
            {size}
          </Text>
        </GlassSurface>
      ))}
    </div>
  );
}
