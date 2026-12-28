import { Card, DateField } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <Card style={{ width: 236 }}>
      <DateField label="떠나는 날" defaultValue="2026-05-14" format={{ month: "long", day: "numeric", weekday: "long" }} />
    </Card>
  );
}
