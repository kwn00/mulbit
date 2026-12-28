import { ActionButton, AlertDialog } from "@mulbit/react";

export default function Single() {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger render={<ActionButton variant="glass">예약하기</ActionButton>} />
      <AlertDialog.Content title="방금 자리가 모두 찼어요" description="비어 있는 시간을 보여드릴게요.">
        <AlertDialog.Action>시간 다시 고르기</AlertDialog.Action>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
}
