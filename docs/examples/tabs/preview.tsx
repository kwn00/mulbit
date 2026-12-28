import { Badge, Card, CardHeader, HStack, Tabs, Text } from "@mulbit/react";

const reviews = [
  ["하늘", "창가 자리에 앉으면 책장 넘기는 소리와 물소리만 들려요."],
  ["보리", "추천해 주신 시집이 정말 좋았어요. 다음 달에 또 갈게요."],
];
const panel = { minHeight: 128, paddingTop: 20 };

export default function Preview() {
  return (
    <Card padding="large" style={{ width: "min(100%, 400px)" }}>
      <CardHeader title="물결 책방" description="호수 옆 두 칸짜리 책방" trailing={<Badge tone="positive">영업 중</Badge>} />
      <Tabs.Root defaultValue="about">
        <Tabs.List aria-label="물결 책방 정보">
          <Tabs.Trigger value="about">소개</Tabs.Trigger>
          <Tabs.Trigger value="reviews">후기</Tabs.Trigger>
          <Tabs.Trigger value="visit">오시는 길</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="about" style={panel}>
          <Text as="p" style={{ margin: 0 }}>
            물과 산책에 관한 책을 모아 두었어요. 고른 책은 호수가 보이는 자리에서 해가 질 때까지 읽을 수 있어요.
          </Text>
        </Tabs.Content>
        <Tabs.Content value="reviews" style={{ ...panel, display: "grid", gap: 14, alignContent: "start" }}>
          {reviews.map(([name, text]) => (
            <Text key={name} as="p" textStyle="t4" style={{ margin: 0 }}>
              <strong>{name}</strong> {text}
            </Text>
          ))}
        </Tabs.Content>
        <Tabs.Content value="visit" style={{ ...panel, display: "grid", gap: 10, alignContent: "start" }}>
          <HStack justify="between">
            <Text tone="neutralMuted">걸어서</Text>
            <Text>호수역 2번 출구에서 7분</Text>
          </HStack>
          <HStack justify="between">
            <Text tone="neutralMuted">여는 시간</Text>
            <Text>낮 12시부터 저녁 8시까지</Text>
          </HStack>
        </Tabs.Content>
      </Tabs.Root>
    </Card>
  );
}
