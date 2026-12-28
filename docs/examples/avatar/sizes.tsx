import { Avatar, Card, HStack, Text, VStack } from "@mulbit/react";

const sizes = [
  ["xsmall", 24],
  ["small", 32],
  ["medium", 40],
  ["large", 56],
  ["xlarge", 80],
] as const;

export default function Sizes() {
  return (
    <Card padding="large" style={{ maxWidth: "100%" }}>
      <HStack gap="x5" align="end" justify="center" wrap>
        {sizes.map(([size, px]) => (
          <VStack key={size} gap="x2" align="center">
            <Avatar size={size} src="./bg/dawn.webp" />
            <Text textStyle="t3" tone="neutralMuted">
              {px}
            </Text>
          </VStack>
        ))}
      </HStack>
    </Card>
  );
}
