import { useState } from "react";
import { ButtonGroup, ButtonGroupItem, ButtonGroupSeparator, GlassSurface, HStack } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const photos = 5;

export default function Disabled() {
  const [at, setAt] = useState(1);

  return (
    <HStack gap="x3">
      <ButtonGroup aria-label="사진 넘기기">
        <ButtonGroupItem icon={icon("M14.5 6l-6 6 6 6")} aria-label="이전 사진" disabled={at === 1} onClick={() => setAt(at - 1)} />
        <ButtonGroupItem icon={icon("M9.5 6l6 6-6 6")} aria-label="다음 사진" disabled={at === photos} onClick={() => setAt(at + 1)} />
        <ButtonGroupSeparator />
        <ButtonGroupItem disabled={at === 1} onClick={() => setAt(1)}>
          처음으로
        </ButtonGroupItem>
      </ButtonGroup>
      <GlassSurface material="thin" shape="pill" role="status" style={{ padding: "8px 16px" }}>
        {photos}장 중 {at}번째
      </GlassSurface>
    </HStack>
  );
}
