import { Card, HStack, Text } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <Card>
      <HStack gap="x3" align="baseline">
        <Text textStyle="t13" weight="bold">
          가
        </Text>
        <Text textStyle="t10" weight="semibold" tone="brand">
          나
        </Text>
        <Text textStyle="t7" weight="medium" tone="neutralMuted">
          다
        </Text>
        <Text textStyle="t4" tone="neutralSubtle">
          라
        </Text>
      </HStack>
    </Card>
  );
}
