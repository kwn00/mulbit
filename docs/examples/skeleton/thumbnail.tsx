import { Card, HStack, Skeleton, Text, VStack } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <Card variant="glass" style={{ width: 236 }}>
      <Skeleton height={52} radius="r3" />
      <HStack gap="x3">
        <Skeleton width={40} height={40} radius="full" />
        <VStack style={{ flex: 1 }}>
          <Text textStyle="t4">
            <Skeleton width="60%" />
          </Text>
          <Text textStyle="t3">
            <Skeleton width="90%" />
          </Text>
        </VStack>
      </HStack>
    </Card>
  );
}
