import { GlassSurface, HStack, Skeleton, Text, VStack } from "@mulbit/react";

export default function Glass() {
  return (
    <GlassSurface aria-busy material="regular" elevation="floating" style={{ width: "min(100%, 340px)", padding: 16, borderRadius: 32 }}>
      <HStack gap="x4">
        <Skeleton width={72} height={72} radius="r4" />
        <VStack style={{ flex: 1 }}>
          <Text textStyle="t6">
            <Skeleton width="70%" />
          </Text>
          <Text textStyle="t4">
            <Skeleton width="45%" />
          </Text>
        </VStack>
      </HStack>
    </GlassSurface>
  );
}
