import { Card, SelectField } from "@mulbit/react";

const rooms = [
  { value: "sea", label: "바다가 보이는 방" },
  { value: "garden", label: "마당이 있는 방" },
];

export default function States() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <SelectField label="예약한 방" options={rooms} defaultValue="sea" readOnly description="방을 바꾸려면 숙소에 전화해주세요" />
      <SelectField label="침구 종류" options={[]} placeholder="방을 고른 뒤에 정할 수 있어요" disabled />
    </Card>
  );
}
