import { SegmentedControl, SegmentedControlItem, VStack } from "@mulbit/react";

export default function Sizes() {
  return (
    <VStack gap="x5" align="center">
      <SegmentedControl variant="glass" size="medium" aria-label="기간" defaultValue="day">
        <SegmentedControlItem value="day">Medium</SegmentedControlItem>
        <SegmentedControlItem value="week">주간</SegmentedControlItem>
        <SegmentedControlItem value="month">월간</SegmentedControlItem>
      </SegmentedControl>
      <SegmentedControl variant="glass" size="small" aria-label="기간" defaultValue="day">
        <SegmentedControlItem value="day">Small</SegmentedControlItem>
        <SegmentedControlItem value="week">주간</SegmentedControlItem>
        <SegmentedControlItem value="month">월간</SegmentedControlItem>
      </SegmentedControl>
    </VStack>
  );
}
