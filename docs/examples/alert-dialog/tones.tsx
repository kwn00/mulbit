import { ActionButton, AlertDialog, HStack } from "@mulbit/react";

export default function Tones() {
  return (
    <HStack gap="x3" wrap justify="center">
      <AlertDialog.Root>
        <AlertDialog.Trigger render={<ActionButton variant="glass">brand</ActionButton>} />
        <AlertDialog.Content title="초대장을 24명에게 보낼까요?" description="보낸 뒤에는 내용을 고칠 수 없어요.">
          <AlertDialog.Cancel />
          <AlertDialog.Action>보내기</AlertDialog.Action>
        </AlertDialog.Content>
      </AlertDialog.Root>
      <AlertDialog.Root>
        <AlertDialog.Trigger render={<ActionButton variant="glass">critical</ActionButton>} />
        <AlertDialog.Content title="모임을 없앨까요?" description="대화와 일정이 모두 지워지고 되돌릴 수 없어요.">
          <AlertDialog.Cancel />
          <AlertDialog.Action tone="critical">모임 없애기</AlertDialog.Action>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </HStack>
  );
}
