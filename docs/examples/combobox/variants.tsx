import { Card, ComboboxField } from "@mulbit/react";

const Pin = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 21c4.500-4.300 6.800-7.700 6.800-10.700a6.800 6.800 0 0 0-13.600 0c0 3 2.300 6.400 6.800 10.700zM12 12.600a2.300 2.300 0 1 0 0-4.600 2.300 2.300 0 0 0 0 4.600z" />
  </svg>
);
const beaches = ["경포", "광안리", "대천", "만리포", "몽돌", "송정", "월정리", "을왕리", "중문", "하조대", "함덕", "협재"].map((name) => ({ value: name, label: name }));

export default function Variants() {
  return (
    <div style={{ display: "grid", gap: 24, width: "min(100%, 340px)" }}>
      <ComboboxField variant="glass" aria-label="지도에서 볼 바닷가" prefixIcon={<Pin />} options={beaches} placeholder="바닷가 이름" />
      <Card>
        <ComboboxField variant="filled" label="지도를 열면 먼저 볼 바닷가" options={beaches} defaultValue="협재" />
      </Card>
    </div>
  );
}
