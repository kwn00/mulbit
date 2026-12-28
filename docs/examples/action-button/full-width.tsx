import { ActionButton, Card, HStack, Text } from "@mulbit/react";

export default function FullWidth() {
  return (
    <Card style={{ width: "min(100%, 320px)" }}>
      <HStack justify="between">
        <Text tone="neutralMuted">2박 합계</Text>
        <Text textStyle="t7" weight="bold">
          256,000원
        </Text>
      </HStack>
      <ActionButton size="large" fullWidth>
        예약하기
      </ActionButton>
    </Card>
  );
}
