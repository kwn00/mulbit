import { ChipGroup, ChipGroupItem } from "@mulbit/react";

export default function DoAll() {
  return (
    <ChipGroup variant="glass" defaultValue="all" aria-label="거리">
      <ChipGroupItem value="all">전체</ChipGroupItem>
      <ChipGroupItem value="1">1km 안</ChipGroupItem>
      <ChipGroupItem value="3">3km 안</ChipGroupItem>
    </ChipGroup>
  );
}
