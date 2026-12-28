import { Callout, VStack } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <VStack gap="x2" style={{ width: 252 }}>
      <Callout tone="informative" title="내일 새벽에 점검해요" description="2시부터 30분 동안이에요." />
      <Callout tone="positive" title="본인 확인을 마쳤어요" />
    </VStack>
  );
}
