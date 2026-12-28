import { ActionButton, Card, HStack, Text } from "@mulbit/react";

/** 초점은 한 곳에만 있으므로, 나란히 보여주려고 색을 고정했습니다. */
const focused = { outlineColor: "var(--mulbit-color-stroke-focus-ring)" };

export default function Focus() {
  return (
    <HStack gap="x6" wrap justify="center">
      <ActionButton variant="glass" size="large" style={focused}>
        지도에서 보기
      </ActionButton>
      <Card render={<a href="#state" />} style={{ width: 240, gap: 4, ...focused }}>
        <Text textStyle="t6" weight="semibold">
          새벽 시장 산책
        </Text>
        <Text textStyle="t4" tone="neutralMuted">
          토요일 오전 6시, 두 자리 남았어요
        </Text>
      </Card>
    </HStack>
  );
}
