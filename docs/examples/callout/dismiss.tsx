import { useState } from "react";
import { ActionButton, Callout } from "@mulbit/react";

export default function Dismiss() {
  const [open, setOpen] = useState(true);

  if (!open) return <ActionButton variant="glass" onClick={() => setOpen(true)}>안내 다시 보기</ActionButton>;
  return (
    <Callout
      tone="brand"
      title="앨범을 함께 채울 수 있어요"
      description="친구를 초대하면 서로의 사진이 한곳에 모여요."
      onDismiss={() => setOpen(false)}
      style={{ width: "min(100%, 420px)" }}
    />
  );
}
