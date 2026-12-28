import { Card, QuantityPicker } from "@mulbit/react";

export default function Range() {
  return (
    <Card style={{ width: "min(100%, 320px)" }}>
      <QuantityPicker label="좌석 수" description="한 번에 네 자리까지 예매할 수 있어요" min={1} max={4} defaultValue={4} />
    </Card>
  );
}
