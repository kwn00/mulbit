import { useState } from "react";
import { Card, CardHeader, SegmentedControl, SegmentedControlItem, Text } from "@mulbit/react";

const steps = {
  week: [6200, 9100, 7400, 11300, 8240, 4300, 5900],
  month: [48200, 52900, 61300, 55700],
};

export default function Controlled() {
  const [period, setPeriod] = useState<keyof typeof steps>("week");
  const bars = steps[period];

  return (
    <Card padding="large" style={{ width: "min(100%, 360px)" }}>
      <CardHeader
        title={`${bars.reduce((sum, each) => sum + each).toLocaleString("ko-KR")}걸음`}
        trailing={
          <SegmentedControl size="small" aria-label="기간" value={period} onValueChange={(next) => setPeriod(next as keyof typeof steps)}>
            <SegmentedControlItem value="week">주간</SegmentedControlItem>
            <SegmentedControlItem value="month">월간</SegmentedControlItem>
          </SegmentedControl>
        }
      />
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", height: 120 }} aria-hidden>
        {bars.map((each, i) => (
          <div key={i} style={{ width: 28, height: `${(each / Math.max(...bars)) * 100}%`, borderRadius: 8, background: "var(--mulbit-color-bg-brand-solid)" }} />
        ))}
      </div>
      <Text textStyle="t4" tone="neutralMuted">
        {period === "week" ? "지난 7일 동안 걸은 걸음이에요" : "지난 4주 동안 걸은 걸음이에요"}
      </Text>
    </Card>
  );
}
