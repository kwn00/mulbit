import { Card, Text, VStack } from "@mulbit/react";

export default function DoNear() {
  return (
    <Card style={{ width: 230 }}>
      <VStack gap="x4">
        <VStack>
          <Text textStyle="t3" tone="neutralMuted">
            모이는 곳
          </Text>
          <Text>산지등대 앞</Text>
        </VStack>
        <VStack>
          <Text textStyle="t3" tone="neutralMuted">
            준비물
          </Text>
          <Text>편한 신발, 물 한 병</Text>
        </VStack>
      </VStack>
    </Card>
  );
}
