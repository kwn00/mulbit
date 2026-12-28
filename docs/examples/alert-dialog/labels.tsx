import { ActionButton, AlertDialog } from "@mulbit/react";

export default function Labels() {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger render={<ActionButton variant="glass">편집 마치기</ActionButton>} />
      <AlertDialog.Content title="저장하지 않은 내용이 있어요" description="지금 나가면 바꾼 내용이 사라져요.">
        <AlertDialog.Cancel>계속 편집하기</AlertDialog.Cancel>
        <AlertDialog.Action tone="critical">저장하지 않고 나가기</AlertDialog.Action>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
}
