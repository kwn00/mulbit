import { useState } from "react";
import { GlassSurface, Text } from "@mulbit/react";

const times = [
  ["오전", "19°"],
  ["오후", "24°"],
  ["밤", "17°"],
];

export default function OnGlass() {
  const [chosen, setChosen] = useState("오후");
  return (
    <GlassSurface material="thick" elevation="floating" style={{ display: "grid", gap: 20, width: "min(100%, 340px)", padding: 24, borderRadius: 32 }}>
      <div>
        <Text as="p" textStyle="t7" weight="bold" tone="onGlass">
          속초 해변
        </Text>
        <Text as="p" textStyle="t4" tone="onGlassMuted">
          파도 0.5m, 바람이 약해요
        </Text>
      </div>
      <div role="group" aria-label="시간대" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
        {times.map(([time, degrees]) => (
          <button
            key={time}
            type="button"
            aria-pressed={time === chosen}
            onClick={() => setChosen(time!)}
            style={{
              display: "grid",
              padding: "10px 0",
              border: 0,
              borderRadius: "var(--mulbit-radius-r4)",
              color: "var(--mulbit-color-fg-on-glass)",
              background: `var(--mulbit-color-bg-on-glass-${time === chosen ? "raised" : "weak"})`,
              font: "inherit",
              cursor: "pointer",
            }}
          >
            <Text textStyle="t3" tone="onGlassMuted">
              {time}
            </Text>
            <Text textStyle="t6" weight="semibold" tone="onGlass">
              {degrees}
            </Text>
          </button>
        ))}
      </div>
      <Text textStyle="t4" weight="medium" tone="critical">
        저녁 7시부터 물에 들어갈 수 없어요
      </Text>
    </GlassSurface>
  );
}
