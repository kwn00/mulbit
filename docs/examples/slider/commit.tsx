import { useState } from "react";
import { Card, Slider, Text } from "@mulbit/react";

export default function Commit() {
  const [saved, setSaved] = useState(8000);

  return (
    <Card padding="large" style={{ width: "min(100%, 360px)" }}>
      <Slider label="하루 걸음 목표" showValue defaultValue={8000} min={2000} max={20000} step={500} locale="ko-KR" onValueCommitted={setSaved} />
      <Text textStyle="t4" tone="neutralMuted">
        저장된 목표는 {saved.toLocaleString("ko-KR")}걸음이에요
      </Text>
    </Card>
  );
}
