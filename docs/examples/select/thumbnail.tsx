import { Card, SelectField } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <Card style={{ width: 236 }}>
      <SelectField label="여행할 곳" options={[{ value: "jeju", label: "제주" }]} defaultValue="jeju" />
    </Card>
  );
}
