import { ActionButton, GlassSurface, ResultSection } from "@mulbit/react";

export default function Glass() {
  return (
    <GlassSurface material="thick" elevation="floating" style={{ width: "min(100%, 340px)", borderRadius: 36 }}>
      <ResultSection
        size="medium"
        asset={
          <svg viewBox="0 0 48 48" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 21a12 12 0 0 1 24 0c0 10 4 13 4 13H8s4-3 4-13zM20 40h8" />
          </svg>
        }
        title="새 소식이 없어요"
        description="함께 쓰는 앨범에 사진이 올라오면 여기에서 알려드려요."
        primaryAction={
          <ActionButton size="small" variant="neutralWeak">
            앨범 고르기
          </ActionButton>
        }
      />
    </GlassSurface>
  );
}
