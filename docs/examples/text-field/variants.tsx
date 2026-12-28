import { Card, TextField } from "@mulbit/react";

const Pen = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.5 19.500l1-4L16 5a2.100 2.100 0 0 1 3 3L8.500 18.500zM14 7l3 3" />
  </svg>
);

export default function Variants() {
  return (
    <div style={{ display: "grid", gap: 24, width: "min(100%, 360px)" }}>
      <TextField variant="glass" aria-label="사진 설명" prefixIcon={<Pen />} placeholder="사진에 한마디 남기기" />
      <Card>
        <TextField variant="filled" label="앨범 이름" defaultValue="제주에서 보낸 가을" />
      </Card>
    </div>
  );
}
