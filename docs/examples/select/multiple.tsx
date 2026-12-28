import { useState } from "react";
import { Card, Field, Select } from "@mulbit/react";

const days = [
  { value: "mon", label: "월요일" },
  { value: "tue", label: "화요일" },
  { value: "wed", label: "수요일" },
  { value: "thu", label: "목요일" },
  { value: "fri", label: "금요일" },
  { value: "sat", label: "토요일" },
  { value: "sun", label: "일요일" },
];

export default function Multiple() {
  const [chosen, setChosen] = useState(["tue", "thu"]);
  const names = days.filter(({ value }) => chosen.includes(value)).map(({ label }) => label);

  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <Field label="물 주는 날" description="고른 날 아침에 알려드려요" group>
        <Select.Root items={days} multiple value={chosen} onValueChange={setChosen}>
          <Select.Trigger placeholder="요일 선택">{names.length > 2 ? `${names[0]} 외 ${names.length - 1}일` : names.join(", ")}</Select.Trigger>
          <Select.Content>
            {days.map(({ value, label }) => (
              <Select.Item key={value} value={value}>
                {label}
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Root>
      </Field>
    </Card>
  );
}
