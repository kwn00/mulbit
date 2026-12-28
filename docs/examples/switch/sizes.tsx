import { Card, HStack, Switch } from "@mulbit/react";

export default function Sizes() {
  return (
    <Card padding="large">
      <HStack gap="x8" wrap>
        <Switch size="medium" defaultChecked label="Medium" />
        <Switch size="small" defaultChecked label="Small" />
      </HStack>
    </Card>
  );
}
