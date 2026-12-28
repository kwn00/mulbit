import { ActionButton, Card, CardFooter, CardHeader } from "@mulbit/react";

export default function DontYes() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <CardHeader title="사진 3장을 지울까요?" description="지운 사진은 되돌릴 수 없어요" />
      <CardFooter>
        <ActionButton variant="neutralWeak">아니요</ActionButton>
        <ActionButton variant="criticalSolid">예</ActionButton>
      </CardFooter>
    </Card>
  );
}
