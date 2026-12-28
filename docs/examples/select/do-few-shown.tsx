import { Card, RadioGroup, RadioGroupItem } from "@mulbit/react";

export default function DoFewShown() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <RadioGroup label="받는 방법" defaultValue="mail">
        <RadioGroupItem value="mail" label="메일" />
        <RadioGroupItem value="text" label="문자" />
      </RadioGroup>
    </Card>
  );
}
