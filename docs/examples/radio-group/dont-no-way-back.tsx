import { Card, RadioGroup, RadioGroupItem } from "@mulbit/react";

export default function DontNoWayBack() {
  return (
    <Card>
      <RadioGroup label="좌석" indicator="선택 사항">
        <RadioGroupItem value="window" label="창가" />
        <RadioGroupItem value="aisle" label="복도" />
      </RadioGroup>
    </Card>
  );
}
