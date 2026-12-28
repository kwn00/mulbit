import { Card, HStack, Text, VStack } from "@mulbit/react";

const lines = [
  ["neutral", "주문 번호 2412-0093"],
  ["neutralMuted", "유리 화병 외 두 개"],
  ["neutralSubtle", "12월 27일 오후 3시에 주문"],
  ["brand", "모아서 사면 배송비가 없어요"],
  ["informative", "내일 오전에 도착해요"],
  ["positive", "결제를 마쳤어요"],
  ["warning", "남은 수량이 세 개예요"],
  ["critical", "카드 결제가 거절됐어요"],
] as const;

export default function Tones() {
  return (
    <Card padding="large" style={{ width: "min(100%, 440px)" }}>
      <VStack gap="x3">
        {lines.map(([tone, line]) => (
          <HStack key={tone} gap="x4" align="baseline" justify="between">
            <Text tone={tone}>{line}</Text>
            <Text textStyle="t3" tone="neutralSubtle">
              {tone}
            </Text>
          </HStack>
        ))}
      </VStack>
    </Card>
  );
}
