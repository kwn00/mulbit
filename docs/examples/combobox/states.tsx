import { Card, ComboboxField } from "@mulbit/react";

const guides = ["김여울", "박하늘", "이가람", "정다온"].map((name) => ({ value: name, label: name }));

export default function States() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <ComboboxField label="함께하는 안내자" multiple options={guides} defaultValue={["이가람", "정다온"]} readOnly description="출발 하루 전부터는 바꿀 수 없어요" />
      <ComboboxField label="통역" options={[]} placeholder="여행할 나라를 먼저 골라주세요" disabled />
    </Card>
  );
}
