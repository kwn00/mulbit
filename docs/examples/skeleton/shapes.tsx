import { HStack, Skeleton, Text, VStack } from "@mulbit/react";

const shapes = [
  { name: "프로필", radius: "full", width: 56, height: 56 },
  { name: "버튼", radius: "full", width: 104, height: 44 },
  { name: "앨범 표지", radius: "r4", width: 88, height: 88 },
  { name: "사진", radius: "r5", width: 168, height: 112 },
] as const;

export default function Shapes() {
  return (
    <HStack gap="x8" align="end" justify="center" wrap>
      {shapes.map(({ name, ...shape }) => (
        <VStack key={name} gap="x3" align="center">
          <Skeleton {...shape} />
          <Text textStyle="t3" tone="neutralMuted">
            {name}
          </Text>
        </VStack>
      ))}
    </HStack>
  );
}
