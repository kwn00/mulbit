import { Card, DateField } from "@mulbit/react";

export default function States() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <DateField label="확정된 날" defaultValue="2026-05-14" readOnly description="바꾸려면 숙소에 전화해주세요" />
      <DateField label="돌아오는 날" placeholder="떠나는 날을 먼저 골라주세요" disabled />
    </Card>
  );
}
