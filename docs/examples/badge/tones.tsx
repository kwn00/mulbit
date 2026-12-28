import { Badge, Card, HStack, Text } from "@mulbit/react";

const tones = [
  ["neutral", "임시 저장", "아직 정해지지 않았거나 끝난 상태"],
  ["brand", "새 기능", "알리고 싶은 것"],
  ["informative", "베타", "알아두면 좋은 사실"],
  ["positive", "승인됨", "잘 끝난 상태"],
  ["warning", "곧 만료", "살펴봐야 할 상태"],
  ["critical", "거절됨", "막히거나 실패한 상태"],
] as const;

export default function Tones() {
  return (
    <Card padding="large" style={{ width: "min(100%, 400px)", gap: 12 }}>
      {tones.map(([tone, word, meaning]) => (
        <HStack key={tone} gap="x4">
          <div style={{ width: 72, flexShrink: 0 }}>
            <Badge tone={tone}>{word}</Badge>
          </div>
          <Text textStyle="t4" tone="neutralMuted">
            {meaning}
          </Text>
        </HStack>
      ))}
    </Card>
  );
}
