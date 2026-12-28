import { ActionButton, Card } from "@mulbit/react";

export default function DontSilent() {
  return (
    <Card style={{ width: 260 }}>
      <ActionButton fullWidth disabled>
        예약하기
      </ActionButton>
    </Card>
  );
}
