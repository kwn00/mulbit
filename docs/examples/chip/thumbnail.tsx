import { ChipGroup, ChipGroupItem } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <ChipGroup variant="glass" defaultValue="beach" aria-label="둘러볼 곳" style={{ justifyContent: "center", maxWidth: 200 }}>
      <ChipGroupItem value="all">전체</ChipGroupItem>
      <ChipGroupItem value="beach">바닷가</ChipGroupItem>
      <ChipGroupItem value="forest">숲길</ChipGroupItem>
      <ChipGroupItem value="cafe">카페</ChipGroupItem>
      <ChipGroupItem value="view">전망대</ChipGroupItem>
    </ChipGroup>
  );
}
