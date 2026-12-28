import { useState } from "react";
import { ButtonGroup, ButtonGroupItem, Toolbar, ToolbarButton, ToolbarSpacer } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const HEART = "M12 20S4 15.200 4 9.300A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 8 2.100C20 15.200 12 20 12 20z";

export default function Groups() {
  const [liked, setLiked] = useState(true);

  return (
    <Toolbar aria-label="앨범" style={{ width: "100%", maxWidth: 480 }}>
      <ToolbarButton icon={icon("M14.500 5l-7 7 7 7")} aria-label="앨범 목록으로" />
      <ToolbarSpacer />
      <ButtonGroup aria-label="이 앨범">
        <ButtonGroupItem icon={icon(HEART)} pressed={liked} onPressedChange={setLiked} aria-label="좋아요" />
        <ButtonGroupItem icon={icon("M12 15V4M8 7.5L12 4l4 3.5M6 12H5v8h14v-8h-1")} aria-label="공유" />
      </ButtonGroup>
      <ToolbarButton>선택</ToolbarButton>
    </Toolbar>
  );
}
