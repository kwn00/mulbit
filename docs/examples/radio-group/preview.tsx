import { Card, RadioGroup, RadioGroupItem } from "@mulbit/react";

export default function Preview() {
  return (
    <Card padding="large" style={{ width: "min(100%, 320px)" }}>
      <RadioGroup label="객실" defaultValue="sea">
        <RadioGroupItem value="sea" label="바다 전망" description="해 뜨는 쪽 · 1박 140,000원" />
        <RadioGroupItem value="garden" label="정원 전망" description="조용한 안쪽 · 1박 110,000원" />
        <RadioGroupItem value="attic" label="다락방" description="하늘로 난 창 · 1박 90,000원" />
      </RadioGroup>
    </Card>
  );
}
