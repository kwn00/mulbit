import { Card, HStack, Switch } from "@mulbit/react";

export default function Tones() {
  return (
    <Card padding="large">
      <HStack gap="x8" wrap>
        <Switch tone="brand" defaultChecked label="brand" />
        <Switch tone="neutral" defaultChecked label="neutral" />
      </HStack>
    </Card>
  );
}
