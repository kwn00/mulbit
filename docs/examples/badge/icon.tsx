import { Badge, Card, HStack } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Icon() {
  return (
    <Card padding="large">
      <HStack gap="x2" wrap justify="center">
        <Badge tone="positive" prefixIcon={icon("M5 12.5l4.5 4.5L19 7.5")}>
          확인된 가게
        </Badge>
        <Badge tone="warning" prefixIcon={icon("M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM12 7.5V12l3 2")}>
          2시간 남음
        </Badge>
        <Badge prefixIcon={icon("M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z")}>나만 보기</Badge>
      </HStack>
    </Card>
  );
}
