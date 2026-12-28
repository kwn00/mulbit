import { Card, SegmentedControl, SegmentedControlItem, Switch, VStack } from "@mulbit/react";

export default function Liquid() {
  return (
    <VStack gap="x5" align="center">
      <SegmentedControl variant="glass" defaultValue="day" aria-label="기간">
        <SegmentedControlItem value="day">하루</SegmentedControlItem>
        <SegmentedControlItem value="week">한 주</SegmentedControlItem>
        <SegmentedControlItem value="month">한 달</SegmentedControlItem>
      </SegmentedControl>
      <Card style={{ width: 240 }}>
        <Switch label="물결 소리 켜기" defaultChecked />
      </Card>
    </VStack>
  );
}
