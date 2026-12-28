import { Card, SelectField } from "@mulbit/react";

const hours = Array.from({ length: 9 }, (_, i) => ({ value: `${i + 10}`, label: `${i + 10}시` }));

export default function DontPlaceholder() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <SelectField label="방문 시간" options={hours} placeholder="여기를 눌러 펼치세요" />
    </Card>
  );
}
