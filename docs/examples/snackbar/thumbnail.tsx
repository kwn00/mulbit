import type { ReactNode } from "react";
import { ActionButton, GlassSurface, Text, VStack } from "@mulbit/react";

const Check = (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="var(--mulbit-color-fg-positive-contrast)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17zM8.500 12.200l2.500 2.500 4.800-5.200" />
  </svg>
);

/** A drawing, as a real one would go to the region of the page. */
const Pill = ({ children, icon, action }: { children: string; icon?: ReactNode; action?: string }) => (
  <GlassSurface material="thick" shape="pill" elevation="bar" style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 48, padding: action ? "6px 6px 6px 20px" : "6px 20px 6px 14px" }}>
    {icon}
    <Text textStyle="t4" weight="medium" style={{ flex: 1, whiteSpace: "nowrap" }}>
      {children}
    </Text>
    {action && (
      <ActionButton variant="neutralWeak" size="small" tabIndex={-1}>
        {action}
      </ActionButton>
    )}
  </GlassSurface>
);

export default function Thumbnail() {
  return (
    <VStack gap="x2_5" align="center">
      <Pill icon={Check}>예약을 마쳤어요</Pill>
      <Pill action="되돌리기">메모를 지웠어요</Pill>
    </VStack>
  );
}
