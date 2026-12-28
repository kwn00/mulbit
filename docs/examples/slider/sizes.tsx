import { Card, Slider } from "@mulbit/react";

export default function Sizes() {
  return (
    <Card padding="large" style={{ width: "min(100%, 360px)", gap: 28 }}>
      <Slider size="medium" label="Medium" defaultValue={60} />
      <Slider size="small" label="Small" defaultValue={60} />
    </Card>
  );
}
