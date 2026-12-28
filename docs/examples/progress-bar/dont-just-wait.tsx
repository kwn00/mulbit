import { Card, ProgressBar } from "@mulbit/react";

export default function DontJustWait() {
  return (
    <Card style={{ width: "min(100%, 300px)" }}>
      <ProgressBar label="처리 중" />
    </Card>
  );
}
