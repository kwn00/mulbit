import { Card, Tabs } from "@mulbit/react";

export default function DontSteps() {
  return (
    <Card style={{ width: 300, maxWidth: "100%" }}>
      <Tabs.Root defaultValue="1">
        <Tabs.List fullWidth aria-label="나쁜 예">
          <Tabs.Trigger value="1">1. 주소</Tabs.Trigger>
          <Tabs.Trigger value="2">2. 결제</Tabs.Trigger>
          <Tabs.Trigger value="3">3. 확인</Tabs.Trigger>
        </Tabs.List>
      </Tabs.Root>
    </Card>
  );
}
