import { Card, SegmentedControl, SegmentedControlItem } from "@mulbit/react";

export default function Disabled() {
  return (
    <Card padding="large" style={{ alignItems: "center" }}>
      <SegmentedControl aria-label="타는 곳" defaultValue="ferry">
        <SegmentedControlItem value="ferry">여객선</SegmentedControlItem>
        <SegmentedControlItem value="yacht">요트</SegmentedControlItem>
        <SegmentedControlItem value="submarine" disabled>
          잠수함
        </SegmentedControlItem>
      </SegmentedControl>
      <SegmentedControl aria-label="좌석" defaultValue="deck" disabled>
        <SegmentedControlItem value="deck">갑판</SegmentedControlItem>
        <SegmentedControlItem value="cabin">객실</SegmentedControlItem>
      </SegmentedControl>
    </Card>
  );
}
