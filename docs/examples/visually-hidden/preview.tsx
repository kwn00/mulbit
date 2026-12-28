import { Badge, Card, HStack, Text, VisuallyHidden, VStack } from "@mulbit/react";

export default function Preview() {
  return (
    <Card style={{ width: "min(100%, 300px)" }}>
      <VStack gap="x1_5">
        <HStack justify="between">
          <Text textStyle="t6" weight="semibold">
            물결무늬 유리컵
          </Text>
          <Badge tone="critical">25%</Badge>
        </HStack>
        <HStack gap="x2" align="baseline">
          <Text render={<del />} tone="neutralSubtle">
            <VisuallyHidden>할인 전 가격 </VisuallyHidden>
            32,000원
          </Text>
          <Text textStyle="t7" weight="bold">
            <VisuallyHidden>할인 가격 </VisuallyHidden>
            24,000원
          </Text>
        </HStack>
      </VStack>
    </Card>
  );
}
