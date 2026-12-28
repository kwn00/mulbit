import { Card, HStack, ProgressCircle, Text } from "@mulbit/react";

export default function Tones() {
  return (
    <Card padding="large">
      <HStack gap="x8" justify="center" wrap>
        <ProgressCircle tone="neutral" />
        <ProgressCircle tone="brand" />
        <Text tone="critical">
          <HStack gap="x2">
            <ProgressCircle tone="inherit" size="inherit" />
            다시 연결하는 중
          </HStack>
        </Text>
      </HStack>
    </Card>
  );
}
