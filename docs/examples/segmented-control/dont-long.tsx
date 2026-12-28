import { Card, SegmentedControl, SegmentedControlItem } from "@mulbit/react";

export default function DontLong() {
  return (
    <Card style={{ width: "min(100%, 300px)" }}>
      <SegmentedControl fullWidth aria-label="후기 고르기" defaultValue="all">
        <SegmentedControlItem value="all">전체 후기 보기</SegmentedControlItem>
        <SegmentedControlItem value="photo">사진이 있는 후기</SegmentedControlItem>
        <SegmentedControlItem value="recent">최근 한 달 후기</SegmentedControlItem>
      </SegmentedControl>
    </Card>
  );
}
