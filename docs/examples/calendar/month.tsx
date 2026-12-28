import { useState } from "react";
import { Calendar, Card, CardHeader } from "@mulbit/react";

const tides: Record<string, string> = { "2026-04": "아침이 잔잔해요", "2026-05": "낮 물때가 좋아요", "2026-06": "비 오는 날이 많아요" };

export default function Month() {
  const [month, setMonth] = useState("2026-05");

  return (
    <Card>
      <CardHeader title="배 타는 날" description={tides[month] ?? "아직 예보가 없어요"} />
      <Calendar month={month} onMonthChange={setMonth} />
    </Card>
  );
}
