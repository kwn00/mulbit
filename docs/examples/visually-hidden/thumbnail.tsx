import { Card, Text } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <Card style={{ flexDirection: "row", alignItems: "center", gap: 10, padding: 20 }}>
      <span style={{ padding: "4px 10px", borderRadius: 10, border: "1.5px dashed var(--mulbit-color-fg-neutral-subtle)", color: "var(--mulbit-color-fg-neutral-subtle)", fontSize: 14 }}>
        할인 가격
      </span>
      <Text textStyle="t7" weight="bold">
        24,000원
      </Text>
    </Card>
  );
}
