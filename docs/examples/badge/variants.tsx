import { Badge, Card, HStack, Text } from "@mulbit/react";

const variants = ["weak", "outline", "solid"] as const;

export default function Variants() {
  return (
    <Card padding="large" style={{ width: "min(100%, 400px)" }}>
      {variants.map((variant) => (
        <HStack key={variant} gap="x2">
          <Text textStyle="t3" tone="neutralMuted" style={{ flex: 1 }}>
            {variant}
          </Text>
          <Badge variant={variant}>준비 중</Badge>
          <Badge variant={variant} tone="informative">
            보내는 중
          </Badge>
          <Badge variant={variant} tone="positive">
            도착
          </Badge>
        </HStack>
      ))}
    </Card>
  );
}
