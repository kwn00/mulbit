import { Card, CardBody, CardHeader, ProgressBar } from "@mulbit/react";

export default function Sizes() {
  return (
    <div style={{ width: "100%", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", alignItems: "center", gap: 16 }}>
      <Card>
        <ProgressBar size="medium" value={40} label="사진 정리하는 중" showValue />
      </Card>
      <Card>
        <CardHeader title="받은 소식" />
        <ProgressBar size="small" tone="neutral" aria-label="새 소식을 불러오는 중" />
        <CardBody>하늘 님이 사진 세 장을 함께 보고 싶어 해요.</CardBody>
      </Card>
    </div>
  );
}
