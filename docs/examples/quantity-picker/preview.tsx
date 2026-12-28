import { Card, QuantityPicker, Text } from "@mulbit/react";

export default function Preview() {
  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
        <div style={{ display: "grid", gap: 2 }}>
          <Text weight="semibold">노지 감귤 3kg</Text>
          <Text textStyle="t4" tone="neutralMuted">
            18,000원
          </Text>
        </div>
        <QuantityPicker aria-label="노지 감귤 3kg 수량" defaultValue={2} min={1} max={10} />
      </div>
    </Card>
  );
}
