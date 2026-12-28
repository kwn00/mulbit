import { Accordion } from "@mulbit/react";

const slim = { paddingBlock: 11 };

export default function Thumbnail() {
  return (
    <Accordion.Root variant="separated" defaultValue={["change"]} style={{ width: 252 }}>
      <Accordion.Item value="change">
        <Accordion.Trigger style={slim}>날짜를 바꿀 수 있나요?</Accordion.Trigger>
        <Accordion.Content>하루 전까지 바꿀 수 있어요.</Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="refund">
        <Accordion.Trigger style={slim}>언제 돌려받나요?</Accordion.Trigger>
      </Accordion.Item>
    </Accordion.Root>
  );
}
