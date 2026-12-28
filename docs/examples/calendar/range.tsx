import { useState } from "react";
import { Calendar, Card, CardHeader } from "@mulbit/react";

const DAY = 24 * 60 * 60 * 1000;
const nights = ([from, to]: readonly [string, string]) => (Date.parse(to) - Date.parse(from)) / DAY;

export default function Range() {
  const [stay, setStay] = useState<[string, string]>(["2026-05-13", "2026-05-16"]);

  return (
    <Card>
      <CardHeader title={nights(stay) ? `${nights(stay)}박 묵을게요` : "하루 다녀올게요"} description="첫날과 마지막 날을 눌러주세요" />
      <Calendar range value={stay} onValueChange={setStay} />
    </Card>
  );
}
