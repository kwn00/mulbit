import { ActionButton, Callout, Card, CardHeader } from "@mulbit/react";

export default function Preview() {
  return (
    <Card padding="large" style={{ width: "min(100%, 400px)" }}>
      <CardHeader title="제주에서 보내는 사흘" description="5월 2일부터 4일까지, 두 사람" />
      <Callout
        tone="informative"
        title="아직 날짜를 바꿀 수 있어요"
        description="떠나기 하루 전까지는 수수료가 없어요."
      />
      <ActionButton variant="neutralWeak" fullWidth>
        예약 바꾸기
      </ActionButton>
    </Card>
  );
}
