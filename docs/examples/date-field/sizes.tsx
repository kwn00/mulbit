import { Card, DateField } from "@mulbit/react";

export default function Sizes() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <DateField size="large" label="Large" defaultValue="2026-05-14" />
      <DateField size="medium" label="Medium" defaultValue="2026-05-14" />
    </Card>
  );
}
