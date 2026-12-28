import { ActionButton, HStack } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const Pen = icon("M4.5 19.5l1-4L16 5a2.1 2.1 0 0 1 3 3L8.5 18.5zM14 7l3 3");
const Chevron = icon("M9.5 6l6 6-6 6");
const Share = icon("M12 15V4M8 7.5L12 4l4 3.5M6 12H5v8h14v-8h-1");

export default function Icons() {
  return (
    <HStack gap="x3" wrap justify="center">
      <ActionButton prefixIcon={Pen}>기록하기</ActionButton>
      <ActionButton variant="glass" suffixIcon={Chevron}>
        지도에서 보기
      </ActionButton>
      <ActionButton variant="glass" icon={Share} aria-label="공유하기" />
    </HStack>
  );
}
