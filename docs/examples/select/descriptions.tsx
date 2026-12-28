import { Card, SelectField } from "@mulbit/react";

const icon = (path: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={path} />
  </svg>
);
const places = [
  { value: "door", label: "문 앞", description: "사진을 찍어 보내드려요", prefixIcon: icon("M6 21V4.500A1.500 1.500 0 0 1 7.500 3h9A1.500 1.500 0 0 1 18 4.500V21M3.500 21h17M14.500 12.500v.5") },
  { value: "guard", label: "경비실", description: "저녁 여덟 시까지 맡길 수 있어요", prefixIcon: icon("M4 11l8-7 8 7M6 9.500V20h12V9.500M10 20v-5h4v5") },
  { value: "locker", label: "무인 택배함", description: "비밀번호를 문자로 알려드려요", prefixIcon: icon("M5 3.500h14v17H5zM5 12h14M12 3.500v17") },
  { value: "hand", label: "직접 받기", description: "도착 십 분 전에 전화드려요", prefixIcon: icon("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500c.6-3.600 3.700-5.500 7.500-5.500s6.900 1.900 7.500 5.500") },
];

export default function Descriptions() {
  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <SelectField label="택배를 둘 곳" options={places} defaultValue="door" />
    </Card>
  );
}
