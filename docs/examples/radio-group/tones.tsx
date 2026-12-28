import { Card, HStack, RadioGroup, RadioGroupItem } from "@mulbit/react";

export default function Tones() {
  return (
    <HStack gap="x4" wrap justify="center">
      <Card padding="large">
        <RadioGroup label="brand" tone="brand" defaultValue="new">
          <RadioGroupItem value="new" label="최신순" />
          <RadioGroupItem value="near" label="가까운 순" />
          <RadioGroupItem value="cheap" label="낮은 가격순" />
        </RadioGroup>
      </Card>
      <Card padding="large">
        <RadioGroup label="neutral" tone="neutral" defaultValue="new">
          <RadioGroupItem value="new" label="최신순" />
          <RadioGroupItem value="near" label="가까운 순" />
          <RadioGroupItem value="cheap" label="낮은 가격순" />
        </RadioGroup>
      </Card>
    </HStack>
  );
}
