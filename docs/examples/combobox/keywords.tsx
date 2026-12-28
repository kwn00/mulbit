import { Card, ComboboxField } from "@mulbit/react";

const airports = [
  { value: "CJU", label: "제주국제공항", keywords: ["Jeju", "CJU"], description: "CJU, 제주", group: "국내" },
  { value: "PUS", label: "김해국제공항", keywords: ["Gimhae", "Busan", "부산", "PUS"], description: "PUS, 부산", group: "국내" },
  { value: "GMP", label: "김포국제공항", keywords: ["Gimpo", "Seoul", "서울", "GMP"], description: "GMP, 서울", group: "국내" },
  { value: "ICN", label: "인천국제공항", keywords: ["Incheon", "Seoul", "서울", "ICN"], description: "ICN, 서울", group: "국내" },
  { value: "TPE", label: "타오위안국제공항", keywords: ["Taoyuan", "Taipei", "타이베이", "대만", "TPE"], description: "TPE, 타이베이", group: "해외" },
  { value: "SIN", label: "창이공항", keywords: ["Changi", "Singapore", "싱가포르", "SIN"], description: "SIN, 싱가포르", group: "해외" },
  { value: "LIS", label: "리스본공항", keywords: ["Lisbon", "Lisboa", "포르투갈", "LIS"], description: "LIS, 리스본", group: "해외" },
];

export default function Keywords() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <ComboboxField label="도착하는 공항" options={airports} placeholder="공항, 도시, 코드" />
    </Card>
  );
}
