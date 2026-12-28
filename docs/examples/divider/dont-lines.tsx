import { Card, Divider, Text } from "@mulbit/react";

export default function DontLines() {
  return (
    <Card style={{ width: 230, gap: 10 }}>
      <Text weight="semibold">새벽 바다 수영</Text>
      <Divider />
      <Text textStyle="t4" tone="neutralMuted">
        토요일 오전 6시
      </Text>
      <Divider />
      <Text textStyle="t4">수영복 위에 걸칠 따뜻한 옷을 챙겨 오세요.</Text>
      <Divider />
    </Card>
  );
}
