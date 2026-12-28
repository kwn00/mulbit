import { Card, Tabs, Text } from "@mulbit/react";

export default function Disabled() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <Tabs.Root defaultValue="draft">
        <Tabs.List fullWidth aria-label="원고">
          <Tabs.Trigger value="draft">초고</Tabs.Trigger>
          <Tabs.Trigger value="edited">교정본</Tabs.Trigger>
          <Tabs.Trigger value="final" disabled>
            최종본
          </Tabs.Trigger>
        </Tabs.List>
      </Tabs.Root>
      <Text textStyle="t4" tone="neutralMuted" align="center">
        최종본은 교정이 끝나면 열 수 있어요
      </Text>
    </Card>
  );
}
