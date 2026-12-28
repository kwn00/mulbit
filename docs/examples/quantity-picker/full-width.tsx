import { Card, QuantityPicker } from "@mulbit/react";

export default function FullWidth() {
  return (
    <Card style={{ width: "min(100%, 320px)" }}>
      <QuantityPicker label="함께 갈 사람" size="large" fullWidth min={1} max={8} defaultValue={3} />
    </Card>
  );
}
