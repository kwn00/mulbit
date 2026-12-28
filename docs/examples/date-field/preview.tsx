import { Card, DateField } from "@mulbit/react";

export default function Preview() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <DateField label="떠나는 날" placeholder="날짜 선택" description="하루 전까지 바꿀 수 있어요" />
    </Card>
  );
}
