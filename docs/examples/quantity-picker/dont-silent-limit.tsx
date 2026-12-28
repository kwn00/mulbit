import { Card, QuantityPicker } from "@mulbit/react";

export default function DontSilentLimit() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <QuantityPicker label="수량" min={1} max={2} defaultValue={2} />
    </Card>
  );
}
