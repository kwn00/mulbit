import { ActionButton, Card, CardFooter, CardHeader } from "@mulbit/react";

export default function DontManyTints() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <CardHeader title="속초 바다 앞 방" description="마지막 한 자리 남았어요" />
      <CardFooter>
        <ActionButton variant="neutralSolid">나중에</ActionButton>
        <ActionButton>예약하기</ActionButton>
      </CardFooter>
    </Card>
  );
}
