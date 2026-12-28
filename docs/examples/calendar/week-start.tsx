import { Calendar, Card } from "@mulbit/react";

export default function WeekStart() {
  return (
    <Card>
      <Calendar weekStartsOn={1} locale="en-GB" defaultValue="2026-05-14" aria-label="Departure" />
    </Card>
  );
}
