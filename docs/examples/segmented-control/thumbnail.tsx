import { SegmentedControl, SegmentedControlItem } from "mulbit";

export default function Thumbnail() {
  return (
    <SegmentedControl variant="glass" aria-label="시간대" defaultValue="noon">
      <SegmentedControlItem value="morning">아침</SegmentedControlItem>
      <SegmentedControlItem value="noon">한낮</SegmentedControlItem>
      <SegmentedControlItem value="night">저녁</SegmentedControlItem>
    </SegmentedControl>
  );
}
