import { Card, DateField } from "@mulbit/react";

export default function Far() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <DateField label="처음 만난 날" min="1980-01-01" max="2026-05-14" defaultMonth="2019-06" placeholder="날짜 선택" description="연도와 월을 누르면 돌려서 고를 수 있어요" />
    </Card>
  );
}
