import { Card, DateField } from "@mulbit/react";

export default function Format() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <DateField label="이번 주 모임" defaultValue="2026-05-14" format={{ month: "long", day: "numeric", weekday: "long" }} />
      <DateField label="계약일" defaultValue="2026-05-14" format={{ dateStyle: "medium" }} />
    </Card>
  );
}
