import { ButtonGroup, ButtonGroupItem, Text, Toolbar, ToolbarButton, ToolbarSpacer } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function OverContent() {
  return (
    <div style={{ position: "relative", width: "min(100%, 360px)", height: 460, borderRadius: 40, overflow: "hidden", isolation: "isolate", background: "var(--mulbit-color-bg-layer-default)" }}>
      <article tabIndex={0} style={{ height: "100%", overflowY: "auto", paddingBlockEnd: 84 }}>
        <img src="./bg/reef.webp" alt="얕은 바다에 비친 햇빛" style={{ display: "block", width: "100%", height: 230, objectFit: "cover" }} />
        <div style={{ padding: "20px 24px 0" }}>
          <Text as="h3" textStyle="t7" weight="bold" style={{ margin: "0 0 8px" }}>
            물속에서 본 오후
          </Text>
          <Text as="p" textStyle="articleBody" style={{ margin: 0 }}>
            물이 맑은 날에는 바닥의 모래까지 햇빛이 내려앉아요. 물결이 지날 때마다 그물 같은 무늬가 천천히 흔들리고, 작은 물고기들은 그 사이를 건너다녀요.
          </Text>
          <img src="./bg/dawn.webp" alt="" style={{ display: "block", width: "100%", height: 180, margin: "20px 0", borderRadius: 20, objectFit: "cover" }} />
          <Text as="p" textStyle="articleBody" style={{ margin: 0 }}>
            해가 기울면 물의 색도 바뀌어요. 저녁이 오기 전까지 한참을 보고 있었어요.
          </Text>
        </div>
      </article>
      <Toolbar aria-label="글" style={{ position: "absolute", insetInline: 16, bottom: 16, zIndex: 1 }}>
        <ButtonGroup aria-label="이 글">
          <ButtonGroupItem icon={icon("M12 20S4 15.200 4 9.300A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 8 2.100C20 15.200 12 20 12 20z")} aria-label="좋아요" />
          <ButtonGroupItem icon={icon("M7 4h10v16l-5-4-5 4z")} aria-label="보관" />
          <ButtonGroupItem icon={icon("M12 15V4M8 7.5L12 4l4 3.5M6 12H5v8h14v-8h-1")} aria-label="공유" />
        </ButtonGroup>
        <ToolbarSpacer />
        <ToolbarButton icon={icon("M5 5.500h14v10.500h-8l-4 3.500v-3.500H5z")} aria-label="댓글 쓰기" />
      </Toolbar>
    </div>
  );
}
