import { Card, SelectField } from "@mulbit/react";

const Pin = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 21c4.500-4.300 6.800-7.700 6.800-10.700a6.800 6.800 0 0 0-13.600 0c0 3 2.300 6.400 6.800 10.700zM12 12.600a2.300 2.300 0 1 0 0-4.600 2.300 2.300 0 0 0 0 4.600z" />
  </svg>
);
const maps = [
  { value: "trail", label: "산책길" },
  { value: "cafe", label: "카페" },
  { value: "beach", label: "바닷가" },
  { value: "market", label: "시장" },
  { value: "museum", label: "미술관" },
];

export default function Variants() {
  return (
    <div style={{ display: "grid", gap: 24, width: "min(100%, 340px)" }}>
      <SelectField variant="glass" aria-label="지도에 표시할 곳" prefixIcon={<Pin />} options={maps} defaultValue="trail" />
      <Card>
        <SelectField variant="filled" label="지도를 열면 먼저 볼 곳" options={maps} defaultValue="cafe" />
      </Card>
    </div>
  );
}
