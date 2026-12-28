import { Card, QuantityPicker } from "@mulbit/react";

export default function Variants() {
  return (
    <div style={{ display: "grid", gap: 24, justifyItems: "center" }}>
      <QuantityPicker variant="glass" aria-label="사진에 붙일 스티커 수" defaultValue={3} max={20} />
      <Card>
        <QuantityPicker variant="filled" label="인화할 장수" defaultValue={1} min={1} max={50} />
      </Card>
    </div>
  );
}
