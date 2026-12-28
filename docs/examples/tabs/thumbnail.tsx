import { Tabs } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <Tabs.Root defaultValue="now">
      <Tabs.List variant="pill" aria-label="전시">
        <Tabs.Trigger value="now">전시 중</Tabs.Trigger>
        <Tabs.Trigger value="soon">예정</Tabs.Trigger>
        <Tabs.Trigger value="past">지난</Tabs.Trigger>
      </Tabs.List>
    </Tabs.Root>
  );
}
