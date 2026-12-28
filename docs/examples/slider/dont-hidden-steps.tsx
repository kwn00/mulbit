import { Card, Slider } from "@mulbit/react";

export default function DontHiddenSteps() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <Slider label="물살 세기" defaultValue={1} max={2} />
    </Card>
  );
}
