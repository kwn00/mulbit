import { Card, Tabs, Text, TextArea } from "@mulbit/react";

export default function KeepMounted() {
  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <Tabs.Root defaultValue="write">
        <Tabs.List aria-label="여행 후기">
          <Tabs.Trigger value="write">쓰기</Tabs.Trigger>
          <Tabs.Trigger value="tips">쓰는 법</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="write" keepMounted style={{ minHeight: 168, paddingTop: 20 }}>
          <TextArea label="후기" hideLabel placeholder="어떤 점이 기억에 남았나요?" />
        </Tabs.Content>
        <Tabs.Content value="tips" style={{ minHeight: 168, paddingTop: 20 }}>
          <Text>언제 누구와 갔는지, 다시 간다면 무엇을 챙길지 적으면 다음 사람에게 도움이 돼요.</Text>
        </Tabs.Content>
      </Tabs.Root>
    </Card>
  );
}
