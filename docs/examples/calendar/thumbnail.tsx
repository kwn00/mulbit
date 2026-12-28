import { Calendar, Card } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <Card style={{ zoom: 0.5 }}>
      <Calendar range defaultValue={["2026-05-13", "2026-05-16"]} />
    </Card>
  );
}
