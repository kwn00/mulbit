import type { ReactNode } from "react";
import { ActionButton } from "../../../src/components/action-button/index.ts";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { ResultSection } from "../../../src/components/result-section/index.ts";
import { AlertCircleIcon, CheckIcon, SearchIcon } from "../../../src/icons.tsx";

const Drop = ({ tone, children }: { tone: "brand" | "critical" | "neutral"; children: ReactNode }) => (
  <GlassSurface material={tone} elevation="bar" shape="pill" style={{ width: 72, height: 72, display: "grid", placeItems: "center" }}>
    {children}
  </GlassSurface>
);
const page = { background: "var(--mulbit-color-bg-layer-default)", borderRadius: 24, display: "flex", minHeight: 300 } as const;

export default function Scene() {
  return (
    <div style={{ padding: 16, display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))" }}>
      <div style={page}>
        <ResultSection
          asset={<Drop tone="brand"><CheckIcon width="32" height="32" /></Drop>}
          title="주문을 마쳤어요"
          description="물건이 출발하면 바로 알려드릴게요. 지금은 주문 내역에서 확인할 수 있어요."
          primaryAction={<ActionButton>주문 내역 보기</ActionButton>}
          secondaryAction={<ActionButton variant="ghost">계속 둘러보기</ActionButton>}
        />
      </div>
      <div style={page}>
        <ResultSection
          role="alert"
          asset={<Drop tone="critical"><AlertCircleIcon width="36" height="36" /></Drop>}
          title="화면을 불러오지 못했어요"
          description="인터넷에 연결되어 있는지 확인하고 다시 시도해 주세요."
          primaryAction={<ActionButton variant="neutralSolid">다시 시도</ActionButton>}
        />
      </div>
      <div style={page}>
        <ResultSection
          size="medium"
          asset={<SearchIcon width="40" height="40" />}
          title="‘물빛’에 맞는 결과가 없어요"
          description="다른 낱말로 찾아보거나 철자가 맞는지 확인해 주세요."
          primaryAction={<ActionButton size="small" variant="neutralWeak">검색어 지우기</ActionButton>}
        />
      </div>
      <GlassSurface material="thick" elevation="floating" style={{ display: "flex" }}>
        <ResultSection
          size="medium"
          asset={<SearchIcon width="40" height="40" />}
          title="아직 받은 알림이 없어요"
          description="관심 있는 글에 알림을 켜면 새 소식을 여기에서 볼 수 있어요."
          primaryAction={<ActionButton size="small">알림 켜기</ActionButton>}
          secondaryAction={<ActionButton size="small" variant="ghost">나중에 하기</ActionButton>}
        />
      </GlassSurface>
    </div>
  );
}
