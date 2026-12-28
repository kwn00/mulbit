import { ActionButton, Card, CardFooter, CardHeader } from "@mulbit/react";

export default function DoOnePress() {
  return (
    <Card style={{ width: 260 }}>
      <CardHeader title="새벽 바다 수영" description="토요일 오전 6시" />
      <CardFooter>
        <ActionButton size="small">신청하기</ActionButton>
        <ActionButton size="small" variant="neutralWeak">
          자세히
        </ActionButton>
      </CardFooter>
    </Card>
  );
}
