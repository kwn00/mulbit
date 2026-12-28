import { ActionButton, GlassSurface, Text, Tooltip } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const Cloud = icon("M7 18.500a4 4 0 0 1-.500-8 5.500 5.500 0 0 1 10.700-1A4.500 4.500 0 0 1 17 18.500M4 4l16 16");

export default function Sentence() {
  return (
    <GlassSurface shape="pill" elevation="bar" style={{ display: "flex", alignItems: "center", gap: 24, padding: "6px 6px 6px 24px" }}>
      <Text weight="semibold">아침 바다 메모</Text>
      <Tooltip content="이 기기에만 저장돼요. 다른 기기에서도 보려면 동기화를 켜주세요.">
        <ActionButton variant="neutralWeak" icon={Cloud} aria-label="동기화 켜기" />
      </Tooltip>
    </GlassSurface>
  );
}
