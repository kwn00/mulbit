import { Card, ComboboxField } from "@mulbit/react";

const cities = ["제주", "강릉"].map((name) => ({ value: name, label: name }));

export default function Thumbnail() {
  return (
    <Card style={{ width: 236 }}>
      <ComboboxField label="가고 싶은 곳" multiple options={cities} defaultValue={["제주", "강릉"]} />
    </Card>
  );
}
