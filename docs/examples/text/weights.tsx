import { Card, HStack, Text, VStack } from "@mulbit/react";

const weights = ["regular", "medium", "semibold", "bold"] as const;

export default function Weights() {
  return (
    <Card padding="large" style={{ width: "min(100%, 440px)" }}>
      <VStack gap="x3">
        {weights.map((weight) => (
          <HStack key={weight} gap="x4" align="baseline" justify="between">
            <Text textStyle="t7" weight={weight}>
              내일은 파도가 높아요
            </Text>
            <Text textStyle="t3" tone="neutralSubtle">
              {weight}
            </Text>
          </HStack>
        ))}
      </VStack>
    </Card>
  );
}
