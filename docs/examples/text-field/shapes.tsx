import { TextField } from "@mulbit/react";

const Smile = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.500 14.500c1.800 2.300 5.200 2.300 7 0M9 9.500v.5M15 9.500v.5" />
  </svg>
);

export default function Shapes() {
  return (
    <div style={{ display: "grid", gap: 16, width: "min(100%, 360px)" }}>
      <TextField variant="glass" shape="rounded" aria-label="제목" placeholder="rounded" />
      <TextField variant="glass" shape="pill" aria-label="댓글" prefixIcon={<Smile />} placeholder="pill" />
    </div>
  );
}
