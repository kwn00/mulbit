import { Avatar, Card, HStack, Text, VStack } from "@mulbit/react";

const Waves = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 8c2.2-2 3.8-2 6 0s3.8 2 6 0 3.8-2 6 0M3 13c2.2-2 3.8-2 6 0s3.8 2 6 0 3.8-2 6 0M3 18c2.2-2 3.8-2 6 0s3.8 2 6 0 3.8-2 6 0" />
  </svg>
);
const people = [
  ["새로 온 사람", <Avatar size="large" />],
  ["이서연", <Avatar size="large" fallback="서연" />],
  ["하늘", <Avatar size="large" src="./no-such-picture.webp" fallback="하늘" />],
  ["느린 바다", <Avatar size="large" shape="squircle" fallback={<Waves />} />],
] as const;

export default function Fallback() {
  return (
    <Card style={{ maxWidth: "100%" }}>
      <HStack gap="x3" wrap justify="center">
        {people.map(([name, avatar]) => (
          <VStack key={name} gap="x2" align="center" style={{ width: 88 }}>
            {avatar}
            <Text textStyle="t3">{name}</Text>
          </VStack>
        ))}
      </HStack>
    </Card>
  );
}
