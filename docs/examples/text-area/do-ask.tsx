import { Card, TextArea } from "@mulbit/react";

export default function DoAsk() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <TextArea size="medium" label="불편한 점이 있었나요?" minRows={2} placeholder="물소리, 온도, 침구처럼 떠오르는 대로 적어주세요" />
    </Card>
  );
}
