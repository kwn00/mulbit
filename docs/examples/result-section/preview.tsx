import { ActionButton, Card, GlassSurface, ResultSection } from "@mulbit/react";

export default function Preview() {
  return (
    <Card padding="none" style={{ width: "min(100%, 380px)" }}>
      <ResultSection
        asset={
          <GlassSurface material="brand" elevation="bar" shape="pill" style={{ display: "grid", placeItems: "center", width: 72, height: 72 }}>
            <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.500l4.500 4.500L19 7.500" />
            </svg>
          </GlassSurface>
        }
        title="예약을 마쳤어요"
        description="떠나기 하루 전에 준비할 것을 알려드릴게요."
        primaryAction={<ActionButton>예약 보기</ActionButton>}
        secondaryAction={<ActionButton variant="ghost">처음으로</ActionButton>}
      />
    </Card>
  );
}
