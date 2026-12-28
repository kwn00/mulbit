import { Card, QuantityPicker } from "@mulbit/react";

export default function Step() {
  return (
    <Card style={{ width: "min(100%, 320px)" }}>
      <QuantityPicker label="명함 인쇄" description="50장 단위로 인쇄해요" min={50} max={1000} step={50} defaultValue={200} />
    </Card>
  );
}
