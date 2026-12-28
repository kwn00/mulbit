import { Card, Tabs, Text, VStack } from "@mulbit/react";

const steps = [
  ["week", "주간", "8,210걸음"],
  ["month", "월간", "7,640걸음"],
  ["year", "연간", "6,985걸음"],
];
const triggers = steps.map(([value, name]) => (
  <Tabs.Trigger key={value} value={value!}>
    {name}
  </Tabs.Trigger>
));

export default function Variants() {
  return (
    <VStack gap="x8" align="center" style={{ width: "min(100%, 340px)" }}>
      <Card style={{ width: "100%" }}>
        <Tabs.Root defaultValue="week">
          <Tabs.List variant="line" aria-label="하루 평균 걸음">
            {triggers}
          </Tabs.List>
          {steps.map(([value, , count]) => (
            <Tabs.Content key={value} value={value!} style={{ paddingTop: 20 }}>
              <VStack>
                <Text textStyle="t3" tone="neutralMuted">
                  하루 평균
                </Text>
                <Text textStyle="t8" weight="bold">
                  {count}
                </Text>
              </VStack>
            </Tabs.Content>
          ))}
        </Tabs.Root>
      </Card>
      <Tabs.Root defaultValue="week">
        <Tabs.List variant="pill" aria-label="기간">
          {triggers}
        </Tabs.List>
      </Tabs.Root>
    </VStack>
  );
}
