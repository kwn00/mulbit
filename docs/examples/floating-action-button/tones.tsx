import { FloatingActionButton, HStack } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Tones() {
  return (
    <HStack gap="x4" wrap justify="center">
      <FloatingActionButton tone="brand" icon={icon("M4.5 19.5l1-4L16 5a2.1 2.1 0 0 1 3 3L8.5 18.5zM14 7l3 3")} label="기록하기" />
      <FloatingActionButton tone="neutral" icon={icon("M20 4L4 11l7 2 2 7z")} label="길 안내" />
      <FloatingActionButton tone="glass" icon={icon("M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.8-4.8")} label="다시 찾기" />
    </HStack>
  );
}
