import { type CSSProperties, useState } from "react";
import { HStack, Slider, Switch, Text, VStack } from "@mulbit/react";

/** 모서리를 이루는 원과 그 중심입니다. */
const circle = (radius: number, at: number, color: string): CSSProperties => ({
  position: "absolute",
  top: at,
  left: at,
  width: radius * 2,
  height: radius * 2,
  borderRadius: "50%",
  border: `1.5px dashed ${color}`,
  background: `radial-gradient(circle, ${color} 3px, transparent 4px)`,
});

export default function Concentric() {
  const [outer, setOuter] = useState(64);
  const [padding, setPadding] = useState(24);
  const [same, setSame] = useState(false);
  const inner = same ? outer : Math.max(outer - padding, 0);

  return (
    <HStack gap="x12" justify="center" wrap style={{ width: "100%", rowGap: 24 }}>
      <div style={{ position: "relative", width: 280, height: 220, padding, borderRadius: outer, background: "var(--mulbit-color-bg-brand-weak-pressed)" }}>
        <div style={{ height: "100%", borderRadius: inner, background: "var(--mulbit-color-bg-layer-default)" }} />
        <span style={circle(outer, 0, "var(--mulbit-color-fg-brand)")} />
        <span style={circle(inner, padding, "var(--mulbit-color-fg-critical)")} />
      </div>
      <VStack gap="x4" style={{ width: 240 }}>
        <Slider label="바깥 둥글기" min={24} max={100} step={4} value={outer} onValueChange={setOuter} showValue />
        <Slider label="여백" min={8} max={40} step={4} value={padding} onValueChange={setPadding} showValue />
        <Switch label="안팎을 같은 값으로" checked={same} onCheckedChange={setSame} />
        <Text textStyle="t4" weight="semibold">
          안쪽 둥글기 {inner}
        </Text>
      </VStack>
    </HStack>
  );
}
