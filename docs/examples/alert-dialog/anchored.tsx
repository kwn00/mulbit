import { useState } from "react";
import { ActionButton, AlertDialog, Text, TextArea, TopNavigation } from "@mulbit/react";

const close = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export default function Anchored() {
  const [draft, setDraft] = useState("파도 소리가 창문을 넘어왔다.");
  const [state, setState] = useState("아직 저장하지 않았어요");

  return (
    <div style={{ width: "min(100%, 360px)", height: 340, borderRadius: 40, overflow: "hidden", isolation: "isolate", background: "var(--mulbit-color-bg-layer-default)" }}>
      <TopNavigation.Root
        title="새 글"
        headingLevel={2}
        leading={
          <AlertDialog.Root>
            <AlertDialog.Trigger render={<TopNavigation.IconButton aria-label="닫기" icon={close} />} />
            <AlertDialog.Content anchored title="쓰던 글이 있어요" description="저장하지 않고 나가면 사라져요.">
              <AlertDialog.Cancel>계속 쓰기</AlertDialog.Cancel>
              <AlertDialog.Action
                tone="critical"
                onClick={() => {
                  setDraft("");
                  setState("버렸어요");
                }}
              >
                버리기
              </AlertDialog.Action>
              <AlertDialog.Action onClick={() => setState("임시로 저장했어요")}>임시 저장</AlertDialog.Action>
            </AlertDialog.Content>
          </AlertDialog.Root>
        }
        trailing={<ActionButton variant="ghost">올리기</ActionButton>}
      />
      <div style={{ display: "grid", gap: 8, padding: "8px 16px" }}>
        <TextArea label="내용" hideLabel minRows={6} value={draft} onValueChange={setDraft} placeholder="오늘 본 물가를 적어 보세요" />
        <Text textStyle="t4" tone="neutralMuted" role="status">
          {state}
        </Text>
      </div>
    </div>
  );
}
