import { useState } from "react";
import { ButtonGroup, ButtonGroupItem, ButtonGroupSeparator, GlassSurface, HStack } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Vertical() {
  const [zoom, setZoom] = useState(14);

  return (
    <HStack gap="x3">
      <ButtonGroup orientation="vertical" size="large" aria-label="지도 크기">
        <ButtonGroupItem icon={icon("M12 5v14M5 12h14")} aria-label="확대" disabled={zoom === 18} onClick={() => setZoom(zoom + 1)} />
        <ButtonGroupItem icon={icon("M5 12h14")} aria-label="축소" disabled={zoom === 10} onClick={() => setZoom(zoom - 1)} />
        <ButtonGroupSeparator />
        <ButtonGroupItem icon={icon("M20 4L4 11l7 2 2 7z")} aria-label="내 위치" onClick={() => setZoom(14)} />
      </ButtonGroup>
      <GlassSurface material="thin" shape="pill" role="status" style={{ padding: "8px 16px" }}>
        {zoom}단계
      </GlassSurface>
    </HStack>
  );
}
