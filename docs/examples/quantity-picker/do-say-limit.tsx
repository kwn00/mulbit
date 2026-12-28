import { Card, QuantityPicker } from "@mulbit/react";

export default function DoSayLimit() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <QuantityPicker label="수량" description="한 사람이 두 개까지 살 수 있어요" min={1} max={2} defaultValue={2} />
    </Card>
  );
}
