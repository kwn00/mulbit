import { Card, Slider } from "@mulbit/react";

export default function Tones() {
  return (
    <Card padding="large" style={{ width: "min(100%, 360px)", gap: 28 }}>
      <Slider tone="brand" label="brand" defaultValue={60} />
      <Slider tone="neutral" label="neutral" defaultValue={60} />
    </Card>
  );
}
