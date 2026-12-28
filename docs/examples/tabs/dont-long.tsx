import { Card, Tabs } from "@mulbit/react";

export default function DontLong() {
  return (
    <Card style={{ width: 300, maxWidth: "100%" }}>
      <Tabs.Root defaultValue="about">
        <Tabs.List aria-label="나쁜 예">
          <Tabs.Trigger value="about">이 책방은 어떤 곳인가요</Tabs.Trigger>
          <Tabs.Trigger value="reviews">다녀온 사람들의 후기 보기</Tabs.Trigger>
          <Tabs.Trigger value="visit">찾아오는 방법 알아보기</Tabs.Trigger>
        </Tabs.List>
      </Tabs.Root>
    </Card>
  );
}
