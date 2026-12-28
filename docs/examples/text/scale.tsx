import { Card, HStack, Text, VStack } from "@mulbit/react";

const steps = ["t13", "t12", "t11", "t10", "t9", "t8", "t7", "t6", "t5", "t4", "t3", "t2", "t1"] as const;

export default function Scale() {
  return (
    <Card padding="large" style={{ width: "min(100%, 440px)" }}>
      <VStack gap="x2">
        {steps.map((step) => (
          <HStack key={step} gap="x4" align="baseline">
            <Text textStyle="t3" tone="neutralSubtle" style={{ width: 28, flexShrink: 0 }}>
              {step}
            </Text>
            <Text textStyle={step} maxLines={1}>
              물빛 하늘
            </Text>
          </HStack>
        ))}
      </VStack>
    </Card>
  );
}
