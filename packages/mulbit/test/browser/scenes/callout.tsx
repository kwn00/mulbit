import { useState } from "react";
import { ActionButton } from "../../../src/components/action-button/index.ts";
import { Callout } from "../../../src/components/callout/index.ts";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";

const tones = ["neutral", "brand", "informative", "positive", "warning", "critical"] as const;
const page = { background: "var(--mulbit-color-bg-layer-default)", padding: 20, borderRadius: 24, display: "grid", gap: 10, alignContent: "start" } as const;

export default function Scene() {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ padding: 16, display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", alignItems: "start" }}>
      <div style={page}>
        {tones.map((tone) => (
          <Callout key={tone} tone={tone} title="안내" description="사진은 최대 10장까지 올릴 수 있어요." />
        ))}
        <Callout description="제목 없이 한 줄만 있는 안내예요." />
        <Callout tone="positive" title="저장했어요" icon={null} />
      </div>
      <div style={page}>
        {open && (
          <Callout
            tone="informative"
            title="새로운 알림 설정이 생겼어요"
            description="받고 싶은 소식만 골라서 받아보세요."
            onDismiss={() => setOpen(false)}
          />
        )}
        <Callout tone="informative" title="한 줄 안내" onDismiss={() => {}} />
        <Callout
          tone="warning"
          title="저장 공간이 부족해요"
          action={
            <ActionButton size="xsmall" variant="neutralWeak">
              정리하기
            </ActionButton>
          }
        />
        <Callout
          tone="critical"
          title="결제하지 못했어요"
          description="등록한 카드의 유효 기간이 지났어요. 카드 정보를 바꾸고 다시 시도해 주세요."
          action={
            <ActionButton size="xsmall" variant="neutralWeak">
              카드 정보 바꾸기
            </ActionButton>
          }
          onDismiss={() => {}}
        />
        <Callout tone="brand" title="물빛 0.2가 나왔어요" description="무엇이 달라졌는지 확인해 보세요." onClick={() => {}} />
        <Callout tone="neutral" title="공지" render={<a href="#notice" />} />
      </div>
      <GlassSurface material="thick" elevation="floating" style={{ padding: 20, display: "grid", gap: 10 }}>
        {tones.map((tone) => (
          <Callout key={tone} tone={tone} title="유리 위의 안내" description="유리 위에서도 글자가 또렷하게 읽혀야 해요." />
        ))}
        <Callout title="눌러서 자세히 보기" onClick={() => {}} />
      </GlassSurface>
    </div>
  );
}
