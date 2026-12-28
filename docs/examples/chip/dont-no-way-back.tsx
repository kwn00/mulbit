import { ChipGroup, ChipGroupItem } from "@mulbit/react";

export default function DontNoWayBack() {
  return (
    <ChipGroup variant="glass" defaultValue="1" aria-label="거리">
      <ChipGroupItem value="1">1km 안</ChipGroupItem>
      <ChipGroupItem value="3">3km 안</ChipGroupItem>
    </ChipGroup>
  );
}
