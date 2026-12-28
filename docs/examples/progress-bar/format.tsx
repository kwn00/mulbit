import { Card, ProgressBar } from "@mulbit/react";

export default function Format() {
  return (
    <Card padding="large" style={{ width: "min(100%, 360px)" }}>
      <ProgressBar label="128MB 중 받은 양" value={84} max={128} showValue format={{ style: "unit", unit: "megabyte" }} />
      <ProgressBar
        label="설문 12개 중 답한 것"
        value={5}
        max={12}
        showValue
        format={{ style: "decimal" }}
        getAriaValueText={(answered) => `12개 중 ${answered}개`}
      />
    </Card>
  );
}
