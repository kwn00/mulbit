import { ActionButton, TextArea, TopNavigation } from "@mulbit/react";

export default function DontBack() {
  return (
    <div style={{ width: 320, maxWidth: "100%", height: 170, borderRadius: 28, overflow: "hidden", isolation: "isolate", background: "var(--mulbit-color-bg-layer-default)" }}>
      <TopNavigation.Root
        title="새 글"
        headingLevel={2}
        leading={<TopNavigation.BackButton />}
        trailing={<ActionButton variant="ghost">올리기</ActionButton>}
      />
      <div style={{ padding: "4px 12px" }}>
        <TextArea label="내용" hideLabel minRows={2} defaultValue="파도 소리가 창문을 넘어왔다." />
      </div>
    </div>
  );
}
