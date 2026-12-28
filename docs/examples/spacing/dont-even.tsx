import { Card, Text, VStack } from "@mulbit/react";

export default function DontEven() {
  return (
    <Card style={{ width: "min(100%, 250px)" }}>
      <VStack gap="x2_5">
        <Text textStyle="t3" tone="neutralMuted">모이는 곳</Text>
        <Text weight="semibold">북쪽 선착장</Text>
        <Text textStyle="t3" tone="neutralMuted">출발 시각</Text>
        <Text weight="semibold">오전 9시</Text>
      </VStack>
    </Card>
  );
}
