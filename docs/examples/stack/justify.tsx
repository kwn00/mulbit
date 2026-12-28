import { ActionButton, Card, HStack, Text } from "@mulbit/react";

const lines = [
  ["유리 화병", "28,000원"],
  ["배송비", "3,000원"],
];

export default function Justify() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      {lines.map(([name, price]) => (
        <HStack key={name} gap="x4" justify="between">
          <Text tone="neutralMuted">{name}</Text>
          <Text>{price}</Text>
        </HStack>
      ))}
      <HStack gap="x2" justify="end">
        <ActionButton variant="neutralWeak">더 담기</ActionButton>
        <ActionButton>31,000원 결제</ActionButton>
      </HStack>
    </Card>
  );
}
