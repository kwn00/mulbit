import { Card, DateField } from "@mulbit/react";

const booked = ["2026-05-08", "2026-05-09", "2026-05-22", "2026-05-23"];

export default function Range() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <DateField
        label="묵을 날"
        range
        defaultValue={["2026-05-13", "2026-05-16"]}
        min="2026-05-04"
        max="2026-07-31"
        isDateDisabled={(day) => booked.includes(day)}
        description="예약이 찬 날은 고를 수 없어요"
      />
    </Card>
  );
}
