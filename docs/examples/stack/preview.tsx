import { ActionButton, Avatar, Badge, Card, HStack, Text, VStack } from "@mulbit/react";

export default function Preview() {
  return (
    <Card style={{ width: "min(100%, 380px)" }}>
      <VStack gap="x4">
        <HStack gap="x3">
          <Avatar src="./bg/reef.webp" size="large" />
          <VStack gap="x0_5" style={{ flex: 1 }}>
            <Text weight="semibold" maxLines={1}>
              느린 바다 모임
            </Text>
            <Text textStyle="t4" tone="neutralMuted" maxLines={1}>
              서귀포에서 매주 만나요
            </Text>
          </VStack>
          <ActionButton size="small">참여</ActionButton>
        </HStack>
        <Text textStyle="t4">물때에 맞춰 두 시간쯤 걷고, 따뜻한 차를 마시며 본 것을 나눠요.</Text>
        <HStack gap="x1_5" wrap>
          <Badge tone="brand">산책</Badge>
          <Badge>초보 환영</Badge>
          <Badge>12명</Badge>
        </HStack>
      </VStack>
    </Card>
  );
}
