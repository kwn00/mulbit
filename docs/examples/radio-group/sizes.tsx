import { Card, HStack, RadioGroup, RadioGroupItem } from "@mulbit/react";

export default function Sizes() {
  return (
    <HStack gap="x4" wrap justify="center">
      <Card padding="large">
        <RadioGroup label="Medium" size="medium" defaultValue="day">
          <RadioGroupItem value="day" label="매일" />
          <RadioGroupItem value="week" label="매주" />
          <RadioGroupItem value="month" label="매달" />
        </RadioGroup>
      </Card>
      <Card padding="large">
        <RadioGroup label="Large" size="large" defaultValue="day">
          <RadioGroupItem value="day" label="매일" />
          <RadioGroupItem value="week" label="매주" />
          <RadioGroupItem value="month" label="매달" />
        </RadioGroup>
      </Card>
    </HStack>
  );
}
