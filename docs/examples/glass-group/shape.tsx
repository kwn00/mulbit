import { GlassGroup, GlassGroupItem, Text } from "@mulbit/react";

const icon = (d: string, size: number) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

export default function Shape() {
  return (
    <GlassGroup material="thick" spacing={16} elevation="floating" role="group" aria-label="재생" style={{ display: "grid", justifyItems: "center", gap: 4 }}>
      <GlassGroupItem shape="rounded" style={{ display: "grid", gap: 2, width: 260, padding: "20px 24px" }}>
        <Text textStyle="t6" weight="bold">
          밤바다 라디오
        </Text>
        <Text textStyle="t4" tone="onGlassMuted">
          물결 소리와 함께 듣는 한 시간
        </Text>
      </GlassGroupItem>
      <GlassGroupItem render={<button type="button" />} aria-label="재생" style={{ display: "grid", placeItems: "center", width: 72, height: 72 }}>
        {icon("M8 5.500v13l10.500-6.500z", 30)}
      </GlassGroupItem>
    </GlassGroup>
  );
}
