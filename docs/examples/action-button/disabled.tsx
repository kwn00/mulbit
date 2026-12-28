import { useState } from "react";
import { ActionButton, Card, Checkbox } from "@mulbit/react";

export default function Disabled() {
  const [agreed, setAgreed] = useState(false);

  return (
    <Card style={{ width: "min(100%, 320px)" }}>
      <Checkbox checked={agreed} onCheckedChange={setAgreed} label="환불 규정을 읽었어요" description="동의해야 예약할 수 있어요" />
      <ActionButton fullWidth disabled={!agreed}>
        예약하기
      </ActionButton>
    </Card>
  );
}
