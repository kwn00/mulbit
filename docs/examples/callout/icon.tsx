import { Callout, VStack } from "@mulbit/react";

const Gift = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 9h16v3.500H4zM5.500 12.500h13V20h-13zM12 9v11M12 9c-4 0-5.500-1.500-5.500-3S9.500 3.500 12 9zM12 9c4 0 5.500-1.500 5.500-3S14.500 3.500 12 9z" />
  </svg>
);

export default function Icon() {
  return (
    <VStack gap="x3" style={{ width: "min(100%, 420px)" }}>
      <Callout tone="brand" icon={<Gift />} title="선물로 받은 이용권이에요" description="6월 30일까지 쓸 수 있어요." />
      <Callout icon={null} description="예약금은 이용을 마친 다음 날 돌려드려요." />
    </VStack>
  );
}
