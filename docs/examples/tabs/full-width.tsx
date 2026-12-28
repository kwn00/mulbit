import { Card, List, ListItem, Tabs } from "@mulbit/react";

export default function FullWidth() {
  return (
    <Card padding="none" style={{ width: "min(100%, 360px)", paddingTop: 4 }}>
      <Tabs.Root defaultValue="received">
        <Tabs.List fullWidth aria-label="편지함">
          <Tabs.Trigger value="received">받은 편지</Tabs.Trigger>
          <Tabs.Trigger value="sent">보낸 편지</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="received">
          <List aria-label="받은 편지">
            <ListItem title="강물이 녹기 시작했어요" description="은하, 오늘 아침" />
            <ListItem title="지난번 빌린 책 이야기" description="도윤, 토요일" />
          </List>
        </Tabs.Content>
        <Tabs.Content value="sent">
          <List aria-label="보낸 편지">
            <ListItem title="봄에 만나요" description="은하에게, 어제" />
            <ListItem title="사진 잘 받았어요" description="서연에게, 지난주" />
          </List>
        </Tabs.Content>
      </Tabs.Root>
    </Card>
  );
}
