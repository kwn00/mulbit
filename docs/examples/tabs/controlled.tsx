import { useState } from "react";
import { ActionButton, Card, Tabs, Text, VStack } from "@mulbit/react";

export default function Controlled() {
  const [open, setOpen] = useState("summary");

  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <Tabs.Root value={open} onValueChange={setOpen}>
        <Tabs.List aria-label="수영 수업">
          <Tabs.Trigger value="summary">요약</Tabs.Trigger>
          <Tabs.Trigger value="schedule">시간표</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="summary" style={{ minHeight: 136, paddingTop: 20 }}>
          <VStack gap="x4" align="start">
            <Text>물에 뜨는 것부터 배우는 4주 수업이에요. 한 반은 여섯 명이에요.</Text>
            <ActionButton variant="neutralWeak" size="small" onClick={() => setOpen("schedule")}>
              시간표 보기
            </ActionButton>
          </VStack>
        </Tabs.Content>
        <Tabs.Content value="schedule" style={{ minHeight: 136, paddingTop: 20 }}>
          <VStack gap="x2">
            <Text>화요일과 목요일 저녁 7시</Text>
            <Text>토요일 아침 10시</Text>
          </VStack>
        </Tabs.Content>
      </Tabs.Root>
    </Card>
  );
}
