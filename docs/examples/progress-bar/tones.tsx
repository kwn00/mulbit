import { Card, ProgressBar } from "@mulbit/react";

export default function Tones() {
  return (
    <Card padding="large" style={{ width: "min(100%, 360px)" }}>
      <ProgressBar tone="brand" label="휴가 사진 올리는 중" value={64} showValue />
      <ProgressBar tone="neutral" label="지난 기록 정리하는 중" value={28} showValue />
    </Card>
  );
}
