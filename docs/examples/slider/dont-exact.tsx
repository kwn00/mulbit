import { Card, Slider } from "@mulbit/react";

export default function DontExact() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <Slider label="함께 가는 사람" showValue defaultValue={3} min={1} max={12} />
    </Card>
  );
}
