import { ActionButton, snackbar } from "@mulbit/react";

export default function Preview() {
  return (
    <ActionButton variant="glass" size="large" onClick={() => snackbar("링크를 복사했어요")}>
      링크 복사
    </ActionButton>
  );
}
