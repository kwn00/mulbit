import { Badge, Card, HStack, Text } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <Card style={{ width: 216, gap: 12 }}>
      <HStack justify="between">
        <Text weight="medium">바다 수영</Text>
        <Badge tone="positive">확정</Badge>
      </HStack>
      <HStack justify="between">
        <Text weight="medium">등대 걷기</Text>
        <Badge tone="warning">입금 전</Badge>
      </HStack>
    </Card>
  );
}
