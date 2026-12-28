import { ActionButton, snackbar } from "@mulbit/react";

export default function Duration() {
  return (
    <ActionButton
      variant="glass"
      onClick={() =>
        snackbar({
          id: "update",
          title: "새 버전이 준비됐어요",
          description: "다시 열면 바로 쓸 수 있어요",
          duration: Infinity,
          action: { label: "다시 열기", onClick: () => location.reload() },
        })
      }
    >
      업데이트 확인
    </ActionButton>
  );
}
