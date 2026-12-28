import { Callout } from "@mulbit/react";

export default function DoOne() {
  return (
    <Callout
      tone="warning"
      title="오늘 5시에 문을 닫아요"
      description="마지막 주문은 4시까지 받아요. 주차장은 쓸 수 없어요."
      style={{ width: "min(100%, 320px)" }}
    />
  );
}
