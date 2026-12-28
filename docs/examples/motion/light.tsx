import { ActionButton, ButtonGroup, ButtonGroupItem } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Light() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 10 }}>
      <ActionButton variant="glass" size="large" icon={icon("M15 5l-7 7 7 7")} aria-label="뒤로" />
      <ButtonGroup size="large" aria-label="사진">
        <ButtonGroupItem icon={icon("M12 20s-7.500-4.600-7.500-10A4.300 4.300 0 0 1 12 7.300 4.300 4.300 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z")} aria-label="좋아요" />
        <ButtonGroupItem icon={icon("M6 4.500h12V20l-6-4.500L6 20z")} aria-label="저장" />
        <ButtonGroupItem icon={icon("M12 15V4M8 7.500L12 3.500l4 4M5 13v6.500h14V13")} aria-label="공유" />
      </ButtonGroup>
      <ActionButton variant="glass" size="large">
        꾸미기
      </ActionButton>
    </div>
  );
}
