import { ActionButton, Avatar, AvatarGroup, Badge, Card, CardFooter, CardHeader, CardMedia } from "@mulbit/react";

const people = ["leaf", "mist", "dusk", "dawn"];

export default function Preview() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <CardMedia ratio={16 / 9}>
        <img src="./bg/reef.webp" alt="햇빛이 비치는 얕은 바다" />
      </CardMedia>
      <CardHeader
        title="해 질 녘 바다 산책"
        description="물이 빠지는 시간에 맞춰 두 시간쯤 천천히 걸어요."
        trailing={<Badge tone="brand">모집 중</Badge>}
      />
      <CardFooter style={{ justifyContent: "space-between" }}>
        <AvatarGroup size="small" max={3} total={8} aria-label="참여자 8명">
          {people.map((name) => (
            <Avatar key={name} src={`./bg/${name}.webp`} />
          ))}
        </AvatarGroup>
        <ActionButton size="small">신청하기</ActionButton>
      </CardFooter>
    </Card>
  );
}
