import { Accordion } from "@mulbit/react";

export default function DontVagueTitle() {
  return (
    <Accordion.Root variant="separated" style={{ width: "min(100%, 300px)" }}>
      <Accordion.Item value="one">
        <Accordion.Trigger>배송 안내 1</Accordion.Trigger>
        <Accordion.Content>오후 2시 전에 주문하면 내일 도착해요.</Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="two">
        <Accordion.Trigger>배송 안내 2</Accordion.Trigger>
        <Accordion.Content>문 앞이나 경비실에 맡겨 드려요.</Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  );
}
