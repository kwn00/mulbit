import { ActionButton, TextArea, TopNavigation } from "@mulbit/react";

const close = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export default function DoClose() {
  return (
    <div style={{ width: 320, maxWidth: "100%", height: 170, borderRadius: 28, overflow: "hidden", isolation: "isolate", background: "var(--mulbit-color-bg-layer-default)" }}>
      <TopNavigation.Root
        title="새 글"
        headingLevel={2}
        leading={<TopNavigation.IconButton aria-label="닫기" icon={close} />}
        trailing={<ActionButton variant="ghost">올리기</ActionButton>}
      />
      <div style={{ padding: "4px 12px" }}>
        <TextArea label="내용" hideLabel minRows={2} defaultValue="파도 소리가 창문을 넘어왔다." />
      </div>
    </div>
  );
}
