import { Card, SelectField } from "@mulbit/react";

const regions = [
  { value: "seoul", label: "서울" },
  { value: "gangneung", label: "강릉" },
  { value: "busan", label: "부산" },
  { value: "yeosu", label: "여수" },
  { value: "jeju", label: "제주" },
];

export default function Preview() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <SelectField label="여행할 곳" options={regions} placeholder="지역 선택" description="날씨와 물때를 알려드려요" />
    </Card>
  );
}
