import { Card, Text, VStack } from "@mulbit/react";

export default function DoSpace() {
  return (
    <Card style={{ width: 230 }}>
      <VStack>
        <Text weight="semibold">새벽 바다 수영</Text>
        <Text textStyle="t4" tone="neutralMuted">
          토요일 오전 6시
        </Text>
      </VStack>
      <Text textStyle="t4">수영복 위에 걸칠 따뜻한 옷을 챙겨 오세요.</Text>
    </Card>
  );
}
