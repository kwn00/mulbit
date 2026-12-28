import { Card, Slider } from "@mulbit/react";

export default function Format() {
  return (
    <Card padding="large" style={{ width: "min(100%, 360px)", gap: 28 }}>
      <Slider label="밝기" showValue defaultValue={0.7} min={0} max={1} step={0.01} format={{ style: "percent" }} />
      <Slider label="물 온도" showValue defaultValue={38} min={30} max={45} locale="ko-KR" format={{ style: "unit", unit: "celsius" }} />
      <Slider label="기부금" showValue defaultValue={30000} max={100000} step={1000} locale="ko-KR" format={{ style: "currency", currency: "KRW" }} />
    </Card>
  );
}
