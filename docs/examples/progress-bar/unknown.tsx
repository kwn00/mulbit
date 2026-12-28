import { Card, ProgressBar } from "@mulbit/react";

export default function Unknown() {
  return (
    <Card padding="large" style={{ width: "min(100%, 360px)" }}>
      <ProgressBar label="새 버전이 있는지 확인하는 중" />
    </Card>
  );
}
