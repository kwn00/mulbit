import { Card, Tabs } from "@mulbit/react";

export default function DoShort() {
  return (
    <Card style={{ width: 300, maxWidth: "100%" }}>
      <Tabs.Root defaultValue="about">
        <Tabs.List fullWidth aria-label="좋은 예">
          <Tabs.Trigger value="about">소개</Tabs.Trigger>
          <Tabs.Trigger value="reviews">후기</Tabs.Trigger>
          <Tabs.Trigger value="visit">오시는 길</Tabs.Trigger>
        </Tabs.List>
      </Tabs.Root>
    </Card>
  );
}
