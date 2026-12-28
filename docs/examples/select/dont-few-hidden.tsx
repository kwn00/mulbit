import { Card, SelectField } from "@mulbit/react";

const ways = [
  { value: "mail", label: "메일" },
  { value: "text", label: "문자" },
];

export default function DontFewHidden() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <SelectField label="받는 방법" options={ways} defaultValue="mail" />
    </Card>
  );
}
