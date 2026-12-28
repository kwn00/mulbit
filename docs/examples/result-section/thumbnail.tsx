import { GlassSurface, ResultSection } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <GlassSurface material="regular" elevation="floating" style={{ width: 236, borderRadius: 28 }}>
      <ResultSection
        size="medium"
        headingLevel={3}
        style={{ padding: "18px 16px 20px" }}
        asset={
          <svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="24" cy="24" r="18" />
            <path d="M16.500 24.500l5 5 10-10.500" />
          </svg>
        }
        title="예약을 마쳤어요"
        description="하루 전에 알려드릴게요."
      />
    </GlassSurface>
  );
}
