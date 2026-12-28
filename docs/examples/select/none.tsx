import { Card, SelectField } from "@mulbit/react";

const repeats = [
  { value: "", label: "반복 안 함" },
  { value: "daily", label: "매일" },
  { value: "weekly", label: "매주 같은 요일" },
  { value: "monthly", label: "매달 같은 날" },
  { value: "yearly", label: "해마다 같은 날" },
];

export default function None() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <SelectField label="반복" options={repeats} />
    </Card>
  );
}
