import { Card, RadioGroup, RadioGroupItem } from "@mulbit/react";

export default function Horizontal() {
  return (
    <Card padding="large">
      <RadioGroup label="맵기" orientation="horizontal" defaultValue="mild">
        <RadioGroupItem value="mild" label="순한맛" />
        <RadioGroupItem value="medium" label="보통" />
        <RadioGroupItem value="hot" label="매운맛" />
      </RadioGroup>
    </Card>
  );
}
