import { Card, ComboboxField } from "@mulbit/react";

const zones = ["뉴욕", "런던", "리스본", "멜버른", "서울", "싱가포르", "파리", "하노이", "헬싱키"].map((name) => ({ value: name, label: name }));

export default function Sizes() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <ComboboxField size="large" label="Large" options={zones} defaultValue="서울" />
      <ComboboxField size="medium" label="Medium" options={zones} defaultValue="서울" />
    </Card>
  );
}
