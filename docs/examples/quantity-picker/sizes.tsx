import { Card, QuantityPicker } from "@mulbit/react";

export default function Sizes() {
  return (
    <Card>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: 20 }}>
        <QuantityPicker size="large" label="Large" defaultValue={2} />
        <QuantityPicker size="medium" label="Medium" defaultValue={2} />
        <QuantityPicker size="small" label="Small" defaultValue={2} />
      </div>
    </Card>
  );
}
