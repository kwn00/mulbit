import { Card, SelectField } from "@mulbit/react";

const languages = [
  { value: "ko", label: "한국어" },
  { value: "en", label: "English" },
  { value: "ja", label: "日本語" },
  { value: "es", label: "Español" },
  { value: "fr", label: "Français" },
];

export default function Sizes() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <SelectField size="large" label="Large" options={languages} defaultValue="ko" />
      <SelectField size="medium" label="Medium" options={languages} defaultValue="ko" />
    </Card>
  );
}
