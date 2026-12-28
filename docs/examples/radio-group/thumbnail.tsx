import { Card, RadioGroup, RadioGroupItem } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <Card style={{ width: 200 }}>
      <RadioGroup aria-label="객실" defaultValue="sea">
        <RadioGroupItem value="sea" label="바다 전망" />
        <RadioGroupItem value="garden" label="정원 전망" />
      </RadioGroup>
    </Card>
  );
}
