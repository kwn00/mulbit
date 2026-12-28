import { Avatar, AvatarGroup, Card, CardFooter, CardHeader, Text } from "@mulbit/react";

const people = [
  ["나무", "leaf"],
  ["이서연", "dawn"],
  ["하늘", undefined],
  ["바람", "mist"],
  ["여울", "dusk"],
] as const;

export default function Group() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <CardHeader title="새벽 바다 수영" description="토요일 오전 6시, 협재 해변" />
      <CardFooter>
        <AvatarGroup max={4} total={12} aria-label="참여자 12명">
          {people.map(([name, picture]) => (
            <Avatar key={name} alt={name} fallback={name.slice(-2)} src={picture && `./bg/${picture}.webp`} />
          ))}
        </AvatarGroup>
        <Text textStyle="t4" tone="neutralMuted">
          12명이 함께해요
        </Text>
      </CardFooter>
    </Card>
  );
}
