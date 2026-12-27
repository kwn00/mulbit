import { ActionButton } from "../../../src/components/action-button/action-button.tsx";
import { Avatar } from "../../../src/components/avatar/avatar.tsx";
import { GlassSurface } from "../../../src/components/glass-surface/glass-surface.tsx";
import { ChevronRightIcon, PlusIcon } from "../../../src/icons.tsx";

const variants = ["brandSolid", "neutralSolid", "criticalSolid", "glass", "clear", "neutralWeak", "ghost"] as const;
const names = { brandSolid: "저장하기", neutralSolid: "계속하기", criticalSolid: "삭제하기", glass: "지도 보기", clear: "사진 보기", neutralWeak: "나중에", ghost: "취소" };
const row = { display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" } as const;

export default function Scene() {
  return (
    <div style={{ padding: 24, display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 20 }}>
      {(["large", "medium", "small", "xsmall"] as const).map((size) => (
        <div key={size} style={row} data-row={size}>
          {variants.map((variant) => (
            <ActionButton key={variant} variant={variant} size={size}>
              {names[variant]}
            </ActionButton>
          ))}
        </div>
      ))}
      <div style={row} data-row="icons">
        {variants.map((variant) => (
          <ActionButton key={variant} variant={variant} icon={<PlusIcon />} aria-label="추가" />
        ))}
        {(["large", "small", "xsmall"] as const).map((size) => (
          <ActionButton key={size} size={size} variant="glass" icon={<PlusIcon />} aria-label="추가" />
        ))}
      </div>
      <div style={row} data-row="affixes">
        <ActionButton prefixIcon={<PlusIcon />}>새 폴더</ActionButton>
        <ActionButton variant="glass" suffixIcon={<ChevronRightIcon />}>
          자세히
        </ActionButton>
        <ActionButton variant="neutralWeak" size="small" prefixIcon={<PlusIcon />}>
          추가
        </ActionButton>
        <ActionButton prefixIcon={<PlusIcon />} loading>
          저장하기
        </ActionButton>
        <ActionButton variant="glass" loading>
          저장하기
        </ActionButton>
        <ActionButton variant="neutralWeak" loading>
          저장하기
        </ActionButton>
        <ActionButton disabled>사용 불가</ActionButton>
        <ActionButton variant="ghost" disabled>
          사용 불가
        </ActionButton>
        <ActionButton variant="glass" prefixIcon={<Avatar size="xsmall" />}>
          김물빛
        </ActionButton>
      </div>
      <div style={{ width: "min(312px, 100%)", display: "grid", gap: 8 }}>
        <ActionButton fullWidth size="large">
          변경한 내용을 모두 저장하고 이전 화면으로 돌아가기
        </ActionButton>
        <ActionButton fullWidth size="large" variant="glass" prefixIcon={<PlusIcon />}>
          새로 만들기
        </ActionButton>
      </div>
      <GlassSurface material="thick" elevation="floating" style={{ padding: 20, justifySelf: "start", ...row }}>
        {variants.map((variant) => (
          <ActionButton key={variant} variant={variant}>
            {names[variant]}
          </ActionButton>
        ))}
        <ActionButton variant="clear" disabled>
          사용 불가
        </ActionButton>
      </GlassSurface>
    </div>
  );
}
