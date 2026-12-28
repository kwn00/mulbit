import { Card, SelectField } from "@mulbit/react";

const stations = [
  { value: "gangneung", label: "강릉", group: "강원" },
  { value: "sokcho", label: "속초", group: "강원" },
  { value: "gyeongju", label: "경주", group: "경상" },
  { value: "tongyeong", label: "통영", group: "경상" },
  { value: "jeonju", label: "전주", group: "전라" },
  { value: "yeosu", label: "여수", group: "전라" },
  { value: "heuksando", label: "흑산도 (겨울에는 쉬어요)", group: "전라", disabled: true },
];

export default function Groups() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <SelectField label="도착할 곳" options={stations} placeholder="도시 선택" />
    </Card>
  );
}
