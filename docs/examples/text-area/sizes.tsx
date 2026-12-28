import { Card, TextArea } from "@mulbit/react";

export default function Sizes() {
  return (
    <Card style={{ width: "min(100%, 380px)" }}>
      <TextArea size="large" label="Large" minRows={2} defaultValue="넉넉한 여백으로 긴 글을 편하게 적어요." />
      <TextArea size="medium" label="Medium" minRows={2} defaultValue="표나 좁은 패널 안에서 자리를 아껴요." />
    </Card>
  );
}
