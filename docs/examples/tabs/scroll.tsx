import { Card, Tabs, Text } from "@mulbit/react";

const topics = {
  all: ["전체", "이번 주에 올라온 글 128편"],
  sea: ["바다", "밀물과 썰물을 기다리는 법"],
  river: ["강과 하천", "강을 따라 걷는 14킬로미터"],
  lake: ["호수", "안개가 걷히는 시간"],
  rain: ["비 오는 날", "빗소리를 녹음하는 사람들"],
  forest: ["숲과 계곡", "물소리를 따라 오르는 길"],
  winter: ["겨울 물가", "얼음 아래를 보는 창"],
};

export default function Scroll() {
  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <Tabs.Root defaultValue="lake">
        <Tabs.List aria-label="주제">
          {Object.entries(topics).map(([value, [name]]) => (
            <Tabs.Trigger key={value} value={value}>
              {name}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {Object.entries(topics).map(([value, [, title]]) => (
          <Tabs.Content key={value} value={value} style={{ paddingTop: 20 }}>
            <Text textStyle="t6" weight="semibold">
              {title}
            </Text>
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </Card>
  );
}
