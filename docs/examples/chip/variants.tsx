import { Card, Chip, HStack, ToggleChip, VStack } from "@mulbit/react";

export default function Variants() {
  return (
    <VStack gap="x5" align="center">
      <HStack gap="x2">
        <ToggleChip variant="glass" defaultPressed>
          예약 가능
        </ToggleChip>
        <ToggleChip variant="glass">바다 전망</ToggleChip>
        <Chip variant="glass">더 보기</Chip>
      </HStack>
      <Card>
        <HStack gap="x2">
          <ToggleChip defaultPressed>예약 가능</ToggleChip>
          <ToggleChip>바다 전망</ToggleChip>
          <Chip>더 보기</Chip>
        </HStack>
      </Card>
    </VStack>
  );
}
