import { Calendar, Card } from "@mulbit/react";

const booked = ["2026-05-08", "2026-05-09", "2026-05-22", "2026-05-23"];

export default function Limits() {
  return (
    <Card>
      <Calendar range min="2026-05-04" max="2026-07-31" defaultMonth="2026-05" isDateDisabled={(day) => booked.includes(day)} aria-label="묵을 날" />
    </Card>
  );
}
