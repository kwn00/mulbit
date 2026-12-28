import { Card, Divider, HStack, Text, VStack } from "@mulbit/react";

const items = [
  ["유리 화병", "28,000원"],
  ["말린 꽃 한 다발", "12,000원"],
  ["배송비", "3,000원"],
];

export default function Preview() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <VStack gap="x2">
        {items.map(([name, price]) => (
          <HStack key={name} gap="x4" justify="between">
            <Text tone="neutralMuted">{name}</Text>
            <Text>{price}</Text>
          </HStack>
        ))}
      </VStack>
      <Divider />
      <HStack gap="x4" justify="between">
        <Text weight="semibold">모두 더해서</Text>
        <Text textStyle="t7" weight="bold">
          43,000원
        </Text>
      </HStack>
    </Card>
  );
}
