import { Card, RadioGroup, RadioGroupItem } from "@mulbit/react";

export default function DoNeutralChoice() {
  return (
    <Card>
      <RadioGroup label="좌석" defaultValue="any">
        <RadioGroupItem value="any" label="상관없어요" />
        <RadioGroupItem value="window" label="창가" />
        <RadioGroupItem value="aisle" label="복도" />
      </RadioGroup>
    </Card>
  );
}
