import { useState } from "react";
import { ActionButton, AlertDialog, Dialog, TextArea } from "@mulbit/react";

export default function Unsaved() {
  const [open, setOpen] = useState(false);
  const [asking, setAsking] = useState(false);
  const [memo, setMemo] = useState("");

  function leave() {
    setOpen(false);
    setMemo("");
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (next) setOpen(true);
        else if (memo) setAsking(true);
        else leave();
      }}
    >
      <Dialog.Trigger render={<ActionButton variant="glass">메모 쓰기</ActionButton>} />
      <Dialog.Content title="새 메모" showCloseButton={false}>
        <Dialog.Body>
          <TextArea aria-label="메모" placeholder="오늘 본 것을 적어보세요" minRows={4} value={memo} onValueChange={setMemo} />
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Close render={<ActionButton variant="neutralWeak">취소</ActionButton>} />
          <ActionButton disabled={!memo} onClick={leave}>
            저장하기
          </ActionButton>
        </Dialog.Footer>
        <AlertDialog.Root open={asking} onOpenChange={setAsking}>
          <AlertDialog.Content title="쓰던 메모를 버릴까요?" description="적은 내용은 저장되지 않아요.">
            <AlertDialog.Cancel>계속 쓰기</AlertDialog.Cancel>
            <AlertDialog.Action tone="critical" onClick={leave}>
              메모 버리기
            </AlertDialog.Action>
          </AlertDialog.Content>
        </AlertDialog.Root>
      </Dialog.Content>
    </Dialog.Root>
  );
}
