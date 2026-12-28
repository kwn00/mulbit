import { useState } from "react";
import { Card, CardHeader, ChipGroup, ChipGroupItem, HStack, Text } from "@mulbit/react";

const records: Record<string, { distance: number; count: number }> = {
  week: { distance: 9.1, count: 3 },
  month: { distance: 38.4, count: 11 },
  all: { distance: 162.4, count: 48 },
};

export default function Single() {
  const [period, setPeriod] = useState("month");
  const { distance, count } = records[period]!;

  return (
    <Card padding="large" style={{ width: "min(100%, 340px)" }}>
      <CardHeader title="산책 기록" />
      <ChipGroup value={period} onValueChange={setPeriod} aria-label="기간">
        <ChipGroupItem value="week">이번 주</ChipGroupItem>
        <ChipGroupItem value="month">이번 달</ChipGroupItem>
        <ChipGroupItem value="all">전체</ChipGroupItem>
      </ChipGroup>
      <HStack gap="x2" align="baseline">
        <Text textStyle="t11" weight="bold">
          {distance}km
        </Text>
        <Text tone="neutralMuted">{count}번 걸었어요</Text>
      </HStack>
    </Card>
  );
}
