import { Accordion } from "@mulbit/react";

export default function DoClearTitle() {
  return (
    <Accordion.Root variant="separated" style={{ width: "min(100%, 300px)" }}>
      <Accordion.Item value="when">
        <Accordion.Trigger>언제 도착하나요?</Accordion.Trigger>
        <Accordion.Content>오후 2시 전에 주문하면 내일 도착해요.</Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="absent">
        <Accordion.Trigger>집에 없으면 어떻게 하나요?</Accordion.Trigger>
        <Accordion.Content>문 앞이나 경비실에 맡겨 드려요.</Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  );
}
