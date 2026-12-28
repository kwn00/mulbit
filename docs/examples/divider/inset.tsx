import { Card, Divider, Text, VStack } from "@mulbit/react";

const block = { padding: 16 };

export default function Inset() {
  return (
    <Card padding="none" style={{ width: "min(100%, 340px)" }}>
      <VStack gap="x0_5" style={block}>
        <Text weight="semibold">가는 길</Text>
        <Text textStyle="t4" tone="neutralMuted">
          공항에서 버스로 50분 걸려요
        </Text>
      </VStack>
      <Divider inset />
      <VStack gap="x0_5" style={block}>
        <Text weight="semibold">주차</Text>
        <Text textStyle="t4" tone="neutralMuted">
          해변 앞에 무료로 세울 수 있어요
        </Text>
      </VStack>
      <Divider />
      <VStack style={block}>
        <Text textStyle="t4" tone="neutralMuted">
          12월 20일에 확인한 정보예요
        </Text>
      </VStack>
    </Card>
  );
}
