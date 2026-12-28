import { Card, Divider, Text } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <Card style={{ width: 200, gap: 12 }}>
      <Text textStyle="t4" weight="medium">
        오늘
      </Text>
      <Divider />
      <Text textStyle="t4" tone="neutralMuted">
        내일
      </Text>
    </Card>
  );
}
