import { Card, QuantityPicker } from "@mulbit/react";

export default function DontStepFar() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <QuantityPicker label="태어난 해" size="large" fullWidth min={1920} max={2026} defaultValue={2000} format={{ useGrouping: false }} />
    </Card>
  );
}
