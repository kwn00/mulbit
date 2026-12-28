import { Card, Checkbox, CheckboxGroup } from "@mulbit/react";

const days = ["월", "화", "수", "목", "금", "토", "일"];

export default function Horizontal() {
  return (
    <Card padding="large">
      <CheckboxGroup label="물 주는 날" orientation="horizontal" defaultValue={["화", "금"]}>
        {days.map((day) => (
          <Checkbox key={day} value={day} label={day} />
        ))}
      </CheckboxGroup>
    </Card>
  );
}
