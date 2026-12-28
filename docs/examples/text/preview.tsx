import { Card, Text, VStack } from "@mulbit/react";

export default function Preview() {
  return (
    <Card padding="large" style={{ width: "min(100%, 440px)" }}>
      <VStack gap="x3" render={<article />}>
        <Text as="h2" textStyle="screenTitle">
          바다는 해가 뜨기 전에 가장 잔잔해요
        </Text>
        <Text as="p" textStyle="articleBody" tone="neutralMuted">
          새벽에는 육지와 바다의 온도가 비슷해서 바람이 거의 불지 않아요. 물속이 맑게 보여 처음 배우는 분에게도 좋은
          시간이에요.
        </Text>
        <Text textStyle="articleNote" tone="neutralSubtle">
          글 이서연, 12월 27일
        </Text>
      </VStack>
    </Card>
  );
}
