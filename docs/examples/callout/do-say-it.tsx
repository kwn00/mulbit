import { Callout } from "@mulbit/react";

export default function DoSayIt() {
  return (
    <Callout
      tone="critical"
      title="결제하지 못했어요"
      description="카드의 유효 기간이 지났어요. 다른 카드로 다시 결제해 주세요."
      style={{ width: "min(100%, 320px)" }}
    />
  );
}
