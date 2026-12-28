import { useState } from "react";
import { Card, Slider, Text } from "@mulbit/react";

const prices = [32000, 48000, 55000, 61000, 74000, 79000, 88000, 95000, 120000, 160000];

export default function Range() {
  const [range, setRange] = useState<[number, number]>([50000, 100000]);
  const found = prices.filter((price) => price >= range[0] && price <= range[1]);

  return (
    <Card padding="large" style={{ width: "min(100%, 360px)" }}>
      <Slider
        label="1박 요금"
        showValue
        value={range}
        onValueChange={setRange}
        max={200000}
        step={5000}
        minStepsBetweenValues={2}
        locale="ko-KR"
        format={{ style: "currency", currency: "KRW" }}
      />
      <Text textStyle="t4" tone="neutralMuted">
        이 가격대에 숙소 {found.length}곳이 있어요
      </Text>
    </Card>
  );
}
