import { FloatingActionButton } from "@mulbit/react";

const Pen = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.5 19.5l1-4L16 5a2.1 2.1 0 0 1 3 3L8.5 18.5zM14 7l3 3" />
  </svg>
);

export default function Thumbnail() {
  return <FloatingActionButton icon={Pen} label="기록하기" />;
}
