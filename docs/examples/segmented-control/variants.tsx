import { Card, CardBody, CardHeader, SegmentedControl, SegmentedControlItem, Text, VStack } from "@mulbit/react";

export default function Variants() {
  return (
    <VStack gap="x6" align="center" style={{ width: "min(100%, 340px)" }}>
      <SegmentedControl variant="glass" aria-label="지도 종류" defaultValue="glass">
        <SegmentedControlItem value="glass">glass</SegmentedControlItem>
        <SegmentedControlItem value="satellite">위성</SegmentedControlItem>
        <SegmentedControlItem value="depth">수심</SegmentedControlItem>
      </SegmentedControl>
      <Card style={{ width: "100%" }}>
        <CardHeader title="걸음 수" />
        <SegmentedControl variant="filled" fullWidth aria-label="기간" defaultValue="filled">
          <SegmentedControlItem value="filled">filled</SegmentedControlItem>
          <SegmentedControlItem value="week">주간</SegmentedControlItem>
          <SegmentedControlItem value="month">월간</SegmentedControlItem>
        </SegmentedControl>
        <CardBody>
          <Text tone="neutralMuted">오늘은 8,240걸음을 걸었어요</Text>
        </CardBody>
      </Card>
    </VStack>
  );
}
