import { Avatar, Card, HStack, NotificationBadge, Text, VStack } from "@mulbit/react";

const friends = [
  ["나무", "leaf", true],
  ["이서연", "dawn", false],
  ["하늘", "mist", true],
  ["여울", "reef", false],
] as const;

export default function AvatarNews() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <HStack justify="between">
        {friends.map(([name, picture, fresh]) => (
          <VStack key={name} gap="x1_5" align="center">
            <NotificationBadge show={fresh} label="새 사진 있음">
              <Avatar size="large" src={`./bg/${picture}.webp`} />
            </NotificationBadge>
            <Text textStyle="t3">{name}</Text>
          </VStack>
        ))}
      </HStack>
    </Card>
  );
}
