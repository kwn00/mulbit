import type { ReactNode } from "react";
import { ActionButton, Checkbox, HStack, Text, VStack } from "@mulbit/react";

const Close = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

function Reach({ seen, children }: { seen: string; children: ReactNode }) {
  return (
    <VStack gap="x3" align="center">
      <div
        style={{
          display: "grid",
          placeItems: "center",
          minWidth: "var(--mulbit-dimension-touch-target)",
          minHeight: "var(--mulbit-dimension-touch-target)",
          outline: "1.5px dashed var(--mulbit-color-fg-brand)",
          borderRadius: 6,
        }}
      >
        {children}
      </div>
      <Text textStyle="t3" weight="medium" align="center">
        {seen}
      </Text>
    </VStack>
  );
}

export default function TouchTarget() {
  return (
    <HStack gap="x12" align="start" justify="center" wrap style={{ rowGap: 28 }}>
      <Reach seen="높이 32px 버튼">
        <ActionButton size="xsmall">더 보기</ActionButton>
      </Reach>
      <Reach seen="32px 아이콘 버튼">
        <ActionButton size="xsmall" variant="neutralWeak" icon={<Close />} aria-label="닫기" />
      </Reach>
      <Reach seen="22px 체크박스">
        <Checkbox aria-label="동의" defaultChecked />
      </Reach>
    </HStack>
  );
}
