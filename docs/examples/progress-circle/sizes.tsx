import { Card, HStack, ProgressCircle, Text } from "@mulbit/react";

export default function Sizes() {
  return (
    <Card padding="large">
      <HStack gap="x8" justify="center" wrap>
        <ProgressCircle size="medium" />
        <ProgressCircle size="small" />
        <Text textStyle="t4">
          <HStack gap="x2">
            <ProgressCircle size="inherit" />
            저장하는 중
          </HStack>
        </Text>
      </HStack>
    </Card>
  );
}
