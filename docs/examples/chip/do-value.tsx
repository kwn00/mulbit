import { Card, CardHeader, ChipGroup, ChipGroupItem } from "@mulbit/react";

export default function DoValue() {
  return (
    <Card style={{ width: "min(100%, 300px)" }}>
      <CardHeader title="바다에서.jpg" description="어떤 앨범에 넣을까요?" />
      <ChipGroup multiple defaultValue={["여름"]} aria-label="앨범">
        <ChipGroupItem value="여름">여름</ChipGroupItem>
        <ChipGroupItem value="가족">가족</ChipGroupItem>
        <ChipGroupItem value="바다">바다</ChipGroupItem>
      </ChipGroup>
    </Card>
  );
}
