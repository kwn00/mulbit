import { useState } from "react";
import { SegmentedControl, SegmentedControlItem, Text, VStack } from "@mulbit/react";

const water = { morning: "19°", noon: "23°", night: "21°" };

export default function Preview() {
  const [time, setTime] = useState<keyof typeof water>("noon");

  return (
    <VStack align="center" gap="x5">
      <VStack align="center">
        <Text textStyle="t4" weight="medium">
          협재 바다 물 온도
        </Text>
        <Text textStyle="t13" weight="semibold">
          {water[time]}
        </Text>
      </VStack>
      <SegmentedControl variant="glass" aria-label="시간대" value={time} onValueChange={(next) => setTime(next as keyof typeof water)}>
        <SegmentedControlItem value="morning">아침</SegmentedControlItem>
        <SegmentedControlItem value="noon">한낮</SegmentedControlItem>
        <SegmentedControlItem value="night">저녁</SegmentedControlItem>
      </SegmentedControl>
    </VStack>
  );
}
