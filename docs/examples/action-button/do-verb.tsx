import { ActionButton, Card, CardFooter, CardHeader } from "@mulbit/react";

export default function DoVerb() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <CardHeader title="사진 3장을 지울까요?" description="지운 사진은 되돌릴 수 없어요" />
      <CardFooter>
        <ActionButton variant="neutralWeak">그대로 두기</ActionButton>
        <ActionButton variant="criticalSolid">사진 지우기</ActionButton>
      </CardFooter>
    </Card>
  );
}
