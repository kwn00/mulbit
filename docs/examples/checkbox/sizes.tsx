import { Card, Checkbox, VStack } from "@mulbit/react";

export default function Sizes() {
  return (
    <Card padding="large">
      <VStack gap="x5" align="start">
        <Checkbox size="medium" defaultChecked label="Medium" description="목록과 폼" />
        <Checkbox size="large" defaultChecked label="Large" description="꼭 봐야 하는 동의 하나" />
      </VStack>
    </Card>
  );
}
