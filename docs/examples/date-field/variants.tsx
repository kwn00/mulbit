import { Card, DateField } from "@mulbit/react";

export default function Variants() {
  return (
    <div style={{ display: "grid", gap: 24, width: "min(100%, 340px)" }}>
      <DateField variant="glass" aria-label="물때를 볼 날" defaultValue="2026-05-14" />
      <Card>
        <DateField variant="filled" label="알림 받을 날" defaultValue="2026-05-14" />
      </Card>
    </div>
  );
}
