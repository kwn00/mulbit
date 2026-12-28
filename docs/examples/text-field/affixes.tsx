import { Card, TextField } from "@mulbit/react";

const Mail = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3.500 7.500a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2zM4 7.500l8 5.500 8-5.500" />
  </svg>
);

export default function Affixes() {
  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <TextField label="메일" type="email" prefixIcon={<Mail />} placeholder="name@example.com" />
      <TextField label="블로그 주소" prefix="https://" suffix=".example.com" defaultValue="yunseul" />
      <TextField label="하루 예산" suffix="원" inputMode="numeric" defaultValue="80,000" />
    </Card>
  );
}
