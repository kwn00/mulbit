import { Card, Text, VStack } from "@mulbit/react";

export default function DontHierarchy() {
  return (
    <Card style={{ width: 240 }}>
      <VStack gap="x1">
        <Text textStyle="t6" weight="bold" tone="brand">
          새벽 바다 수영
        </Text>
        <Text textStyle="t5" weight="bold" tone="informative">
          토요일 오전 6시, 협재 해변
        </Text>
        <Text textStyle="t7" weight="bold" tone="critical">
          참가비 12,000원
        </Text>
      </VStack>
    </Card>
  );
}
