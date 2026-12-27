import { ActionButton } from "../../../src/components/action-button/action-button.tsx";
import { ButtonGroup, ButtonGroupItem } from "../../../src/components/button-group/button-group.tsx";
import { Chip, ToggleChip } from "../../../src/components/chip/chip.tsx";
import { FloatingActionButton } from "../../../src/components/floating-action-button/floating-action-button.tsx";
import { GlassSurface } from "../../../src/components/glass-surface/glass-surface.tsx";
import { Slider } from "../../../src/components/slider/slider.tsx";
import { ToggleButton } from "../../../src/components/toggle-button/toggle-button.tsx";
import { ArrowLeftIcon, CheckIcon, PlusIcon } from "../../../src/icons.tsx";

const row = { display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" } as const;

const share = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 15V2.5M7.5 7 12 2.5 16.5 7M8 10.5H6a2 2 0 0 0-2 2V20a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.5a2 2 0 0 0-2-2h-2" />
  </svg>
);

/** Everything that answers a touch, with room to be dragged about. */
export default function Scene() {
  return (
    <div style={{ padding: 48, display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 48 }}>
      <div style={row}>
        <ActionButton id="round" variant="glass" icon={share} aria-label="공유" />
        <ActionButton id="beside" variant="glass" icon={<ArrowLeftIcon />} aria-label="뒤로" />
        <ActionButton id="label" variant="glass">
          재생하기
        </ActionButton>
        <ActionButton id="brand">저장하기</ActionButton>
        <ActionButton id="clear" variant="clear">
          사진 보기
        </ActionButton>
      </div>
      <div style={{ ...row, gap: 24 }}>
        <ButtonGroup id="group" size="large" aria-label="편집">
          <ButtonGroupItem icon={<ArrowLeftIcon />} aria-label="뒤로" />
          <ButtonGroupItem icon={<PlusIcon />} aria-label="추가" />
          <ButtonGroupItem icon={<CheckIcon />} aria-label="완료" />
          <ButtonGroupItem icon={<PlusIcon />} aria-label="더 추가" />
        </ButtonGroup>
        <Chip id="chip" variant="glass">
          가까운 순
        </Chip>
        <ToggleChip id="toggle-chip" variant="glass">
          열린 곳
        </ToggleChip>
        <ToggleButton id="toggle" variant="glass">
          찜하기
        </ToggleButton>
      </div>
      <div style={{ ...row, gap: 32, alignItems: "start" }}>
        <GlassSurface id="menu" interactive material="regular" elevation="bar" style={{ padding: "14px 18px", width: 100, display: "grid", gap: 16, borderRadius: 26 }}>
          <span>One</span>
          <span>Two</span>
          <span>Three</span>
          <span>Four</span>
        </GlassSurface>
        <GlassSurface id="holder" interactive material="thick" elevation="bar" style={{ padding: 20, width: "min(300px, 100%)", display: "grid", gap: 16 }}>
          <span>판 위의 버튼에도 빛이 닿아요</span>
          <div style={row}>
            <ActionButton id="inner" size="small">
              확인
            </ActionButton>
            <ActionButton size="small" variant="neutralWeak">
              취소
            </ActionButton>
          </div>
          <Slider id="slider" aria-label="밝기" defaultValue={40} />
        </GlassSurface>
        <GlassSurface id="turned" interactive render={<button type="button" />} style={{ padding: 16, transform: "rotate(-8deg)", border: 0, font: "inherit" }}>
          기울어진 판
        </GlassSurface>
        <FloatingActionButton id="fab" icon={<PlusIcon />} label="글쓰기" />
      </div>
    </div>
  );
}
