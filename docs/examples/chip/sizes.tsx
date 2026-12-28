import { ChipGroup, ChipGroupItem, VStack } from "@mulbit/react";

export default function Sizes() {
  return (
    <VStack gap="x5" align="center">
      {(["medium", "small"] as const).map((size) => (
        <ChipGroup key={size} size={size} variant="glass" defaultValue="all" aria-label={`${size} 크기의 기간`}>
          <ChipGroupItem value="all">{size}</ChipGroupItem>
          <ChipGroupItem value="day">오늘</ChipGroupItem>
          <ChipGroupItem value="week">이번 주</ChipGroupItem>
          <ChipGroupItem value="month">이번 달</ChipGroupItem>
        </ChipGroup>
      ))}
    </VStack>
  );
}
