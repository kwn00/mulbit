import { Card, Slider } from "@mulbit/react";

export default function DoMarks() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <Slider label="물살 세기" defaultValue={1} max={2} marks={[{ value: 0, label: "약하게" }, { value: 1, label: "보통" }, { value: 2, label: "세게" }]} />
    </Card>
  );
}
