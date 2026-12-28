import { ActionButton, Callout, GlassSurface, Text, VStack } from "@mulbit/react";

export default function Glass() {
  return (
    <GlassSurface material="thick" elevation="floating" style={{ width: "min(100%, 360px)", padding: 24, borderRadius: 32 }}>
      <VStack gap="x5">
        <Text textStyle="t7" weight="bold">
          사진 3장을 지울까요?
        </Text>
        <VStack gap="x2">
          <Callout tone="warning" title="함께 쓰는 앨범이에요" description="다른 사람의 앨범에서도 사라져요." />
          <Callout description="지운 사진은 30일 동안 휴지통에 남아요." />
        </VStack>
        <ActionButton variant="criticalSolid">사진 3장 지우기</ActionButton>
      </VStack>
    </GlassSurface>
  );
}
