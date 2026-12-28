import { Card, Tabs, VStack } from "@mulbit/react";

const tabs = (
  <>
    <Tabs.Trigger value="all">전체</Tabs.Trigger>
    <Tabs.Trigger value="unread">안 읽음</Tabs.Trigger>
    <Tabs.Trigger value="archive">보관함</Tabs.Trigger>
  </>
);

export default function Sizes() {
  return (
    <VStack gap="x5" align="center">
      <Card style={{ gap: 12 }}>
        <Tabs.Root defaultValue="all">
          <Tabs.List size="medium" aria-label="Medium">
            {tabs}
          </Tabs.List>
        </Tabs.Root>
        <Tabs.Root defaultValue="all">
          <Tabs.List size="small" aria-label="Small">
            {tabs}
          </Tabs.List>
        </Tabs.Root>
      </Card>
      <Tabs.Root defaultValue="all">
        <Tabs.List variant="pill" size="medium" aria-label="Pill medium">
          {tabs}
        </Tabs.List>
      </Tabs.Root>
      <Tabs.Root defaultValue="all">
        <Tabs.List variant="pill" size="small" aria-label="Pill small">
          {tabs}
        </Tabs.List>
      </Tabs.Root>
    </VStack>
  );
}
