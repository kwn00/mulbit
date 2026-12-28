import { Accordion } from "@mulbit/react";

export default function Glass() {
  return (
    <Accordion.Root variant="glass" defaultValue={["place"]} style={{ width: "min(100%, 360px)", margin: "0 auto" }}>
      <Accordion.Item value="place">
        <Accordion.Trigger description="강릉 안목 해변">찍은 곳</Accordion.Trigger>
        <Accordion.Content>해가 뜨기 20분 전, 방파제 끝에서 찍었어요.</Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="camera">
        <Accordion.Trigger description="35mm, f/2.8">카메라</Accordion.Trigger>
        <Accordion.Content>셔터 속도 1/125초, 감도 400이에요.</Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  );
}
