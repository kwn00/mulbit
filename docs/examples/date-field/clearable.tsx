import { useState } from "react";
import { Card, DateField } from "@mulbit/react";

export default function Clearable() {
  const [day, setDay] = useState("2026-05-14");

  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <DateField label="돌아오는 날" indicator="선택" clearable placeholder="아직 정하지 않았어요" value={day} onValueChange={setDay} />
    </Card>
  );
}
