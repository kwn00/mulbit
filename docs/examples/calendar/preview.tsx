import { useState } from "react";
import { Calendar, Card } from "@mulbit/react";

export default function Preview() {
  const [day, setDay] = useState("2026-05-14");

  return (
    <Card>
      <Calendar value={day} onValueChange={setDay} />
    </Card>
  );
}
