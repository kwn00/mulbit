import { ActionButton, AlertDialog } from "@mulbit/react";

export default function Preview() {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger render={<ActionButton size="large">사진 삭제하기</ActionButton>} />
      <AlertDialog.Content title="사진 12장을 삭제할까요?" description="삭제한 사진은 되돌릴 수 없어요.">
        <AlertDialog.Cancel />
        <AlertDialog.Action tone="critical">삭제하기</AlertDialog.Action>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
}
