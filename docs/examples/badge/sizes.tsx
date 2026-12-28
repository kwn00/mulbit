import { Badge, Card, HStack, Text } from "@mulbit/react";

export default function Sizes() {
  return (
    <Card padding="large" style={{ width: "min(100%, 340px)" }}>
      <HStack gap="x2">
        <Text textStyle="t7" weight="bold">
          제주 바다 지도
        </Text>
        <Badge tone="brand">새 기능</Badge>
      </HStack>
      <HStack gap="x1_5">
        <Text textStyle="t4">물때 미리 보기</Text>
        <Badge size="small" tone="brand">
          새 기능
        </Badge>
      </HStack>
    </Card>
  );
}
