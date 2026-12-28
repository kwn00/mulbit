import { Card, HStack, Text, VStack } from "@mulbit/react";

const gaps = [
  ["x1", "4px"],
  ["x2", "8px"],
  ["x4", "16px"],
  ["x6", "24px"],
] as const;

export default function Gap() {
  return (
    <Card style={{ width: "min(100%, 320px)" }}>
      <VStack gap="x4">
        {gaps.map(([gap, size]) => (
          <HStack key={gap} gap="x4">
            <VStack style={{ width: 36, flexShrink: 0 }}>
              <Text textStyle="t4" weight="semibold">
                {gap}
              </Text>
              <Text textStyle="t2" tone="neutralSubtle">
                {size}
              </Text>
            </VStack>
            <HStack gap={gap}>
              {[1, 2, 3, 4].map((each) => (
                <div key={each} style={{ width: 30, height: 30, borderRadius: 8, background: "var(--mulbit-color-bg-brand-solid)" }} />
              ))}
            </HStack>
          </HStack>
        ))}
      </VStack>
    </Card>
  );
}
