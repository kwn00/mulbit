import { ActionButton, Card, CardBody, CardHeader, ProgressCircle } from "@mulbit/react";

export default function DoInPlace() {
  return (
    <Card aria-busy style={{ width: "min(100%, 260px)" }}>
      <CardHeader title="이번 주 걸음" trailing={<ActionButton size="xsmall" variant="neutralWeak">기록</ActionButton>} />
      <CardBody style={{ display: "grid", placeItems: "center", height: 80 }}>
        <ProgressCircle aria-label="걸음 수를 불러오는 중" />
      </CardBody>
    </Card>
  );
}
