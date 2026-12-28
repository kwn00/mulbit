import type { ReactNode } from "react";
import { ActionButton, Card, Checkbox, HStack, Switch, Text } from "@mulbit/react";

/** 점선이 손가락으로 누를 수 있는 영역입니다. */
const Area = ({ name, children }: { name: string; children: ReactNode }) => (
  <div style={{ display: "grid", justifyItems: "center", gap: 10 }}>
    <div style={{ display: "grid", placeItems: "center", minWidth: 44, height: 44, borderRadius: 10, outline: "1.5px dashed var(--mulbit-color-fg-brand)" }}>
      {children}
    </div>
    <Text textStyle="t3" tone="neutralMuted">
      {name}
    </Text>
  </div>
);

export default function TouchTarget() {
  return (
    <Card padding="large">
      <HStack gap="x8" wrap justify="center">
        <Area name="32px">
          <ActionButton variant="neutralWeak" size="xsmall">
            편집
          </ActionButton>
        </Area>
        <Area name="26px">
          <Switch size="small" defaultChecked aria-label="알림" />
        </Area>
        <Area name="22px">
          <Checkbox defaultChecked aria-label="모두 고르기" />
        </Area>
      </HStack>
    </Card>
  );
}
