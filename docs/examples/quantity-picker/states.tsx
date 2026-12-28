import { Card, QuantityPicker } from "@mulbit/react";

export default function States() {
  return (
    <Card style={{ width: "min(100%, 320px)" }}>
      <QuantityPicker label="예매한 자리" readOnly defaultValue={2} />
      <QuantityPicker label="도시락" disabled defaultValue={0} description="출발 하루 전까지만 고를 수 있어요" />
    </Card>
  );
}
