import { ActionButton, Tooltip, VStack } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const Plus = icon("M12 5v14M5 12h14");
const Minus = icon("M5 12h14");
const Here = icon("M20 4L4 11l7 2 2 7z");

export default function Placement() {
  return (
    <VStack gap="x2">
      <Tooltip content="확대" side="inline-start">
        <ActionButton variant="glass" icon={Plus} aria-label="확대" />
      </Tooltip>
      <Tooltip content="축소" side="inline-start">
        <ActionButton variant="glass" icon={Minus} aria-label="축소" />
      </Tooltip>
      <Tooltip content="내 위치로 가기" side="inline-start">
        <ActionButton variant="glass" icon={Here} aria-label="내 위치로 가기" />
      </Tooltip>
    </VStack>
  );
}
