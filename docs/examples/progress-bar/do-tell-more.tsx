import { ActionButton, Card, HStack, ProgressBar, Text } from "@mulbit/react";

export default function DoTellMore() {
  return (
    <Card style={{ width: "min(100%, 300px)", gap: 8, paddingBottom: 12 }}>
      <ProgressBar label="영상을 바꾸는 중" value={35} showValue />
      <HStack justify="between">
        <Text textStyle="t4" tone="neutralMuted">
          3분쯤 남았어요
        </Text>
        <ActionButton variant="ghost" size="small" style={{ marginInlineEnd: -12 }}>
          그만두기
        </ActionButton>
      </HStack>
    </Card>
  );
}
