import { Card, QuantityPicker } from "@mulbit/react";

export default function DoExact() {
  return (
    <Card>
      <QuantityPicker label="함께 가는 사람" defaultValue={3} min={1} max={12} />
    </Card>
  );
}
