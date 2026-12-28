import { Card, SegmentedControl, SegmentedControlItem } from "@mulbit/react";

export default function DoShort() {
  return (
    <Card style={{ width: "min(100%, 300px)" }}>
      <SegmentedControl fullWidth aria-label="후기 고르기" defaultValue="all">
        <SegmentedControlItem value="all">전체</SegmentedControlItem>
        <SegmentedControlItem value="photo">사진</SegmentedControlItem>
        <SegmentedControlItem value="recent">최근</SegmentedControlItem>
      </SegmentedControl>
    </Card>
  );
}
