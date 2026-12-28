import { Callout, VStack } from "@mulbit/react";

export default function DontMany() {
  return (
    <VStack gap="x2" style={{ width: "min(100%, 320px)" }}>
      <Callout tone="warning" title="오늘 5시에 문을 닫아요" />
      <Callout tone="informative" title="마지막 주문은 4시까지예요" />
      <Callout tone="critical" title="주차장을 쓸 수 없어요" />
    </VStack>
  );
}
