import { Card, CardMedia, HStack, Skeleton, Text, VStack } from "@mulbit/react";

export default function Preview() {
  return (
    <Card aria-busy style={{ width: "min(100%, 340px)" }}>
      <CardMedia inset ratio={16 / 10}>
        <Skeleton height="100%" radius="r5" />
      </CardMedia>
      <HStack gap="x3">
        <Skeleton width={40} height={40} radius="full" />
        <VStack style={{ flex: 1 }}>
          <Text textStyle="t5">
            <Skeleton width="55%" />
          </Text>
          <Text textStyle="t4">
            <Skeleton width="80%" />
          </Text>
        </VStack>
      </HStack>
    </Card>
  );
}
