import { Avatar, Card, Divider, HStack, Text, VStack } from "@mulbit/react";

export default function Align() {
  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <HStack justify="between" align="baseline">
        <Text textStyle="t4" tone="neutralMuted">
          두 명, 네 시간
        </Text>
        <HStack gap="x0_5" align="baseline">
          <Text textStyle="t10" weight="bold">
            42,000
          </Text>
          <Text>원</Text>
        </HStack>
      </HStack>
      <Divider tone="subtle" />
      <HStack gap="x3" align="start">
        <Avatar src="./bg/leaf.webp" size="small" />
        <VStack gap="x0_5" style={{ flex: 1 }}>
          <Text textStyle="t4" weight="semibold">
            나무
          </Text>
          <Text textStyle="t4">바람이 조금 불었지만 물속은 조용했어요. 장비도 모두 챙겨주셔서 빈손으로 가도 괜찮아요.</Text>
        </VStack>
      </HStack>
    </Card>
  );
}
