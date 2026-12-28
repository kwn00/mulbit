import { ActionButton, AlertDialog } from "@mulbit/react";

export default function DeleteAccount() {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger render={<ActionButton variant="glass">계정 삭제</ActionButton>} />
      <AlertDialog.Content title="계정을 삭제할까요?" description="사진 1,204장과 앨범이 모두 사라지고 되돌릴 수 없어요">
        <AlertDialog.Cancel />
        <AlertDialog.Action tone="critical">계정 삭제</AlertDialog.Action>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
}
