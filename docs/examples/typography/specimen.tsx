import { Card, Text } from "@mulbit/react";

export default function Specimen() {
  return (
    <Card render={<article />} padding="large" style={{ width: "min(100%, 520px)" }}>
      <div>
        <Text as="p" textStyle="t4" weight="semibold" tone="brand">
          물가의 기록
        </Text>
        <Text as="h3" textStyle="t11" weight="bold" style={{ marginTop: 6 }}>
          비가 그친 호수는 하늘보다 먼저 밝아집니다
        </Text>
      </div>
      <Text as="p" textStyle="articleBody">
        구름이 걷히기 전에 물이 먼저 환해지는 순간이 있어요. 수면이 흩어진 빛을 모아 되돌려 주기 때문이에요. 그 몇 분을 보려고 일찍
        일어나는 사람들이 있어요.
      </Text>
      <Text as="p" textStyle="articleNote" tone="neutralMuted">
        2026년 5월, 청풍호에서
      </Text>
    </Card>
  );
}
