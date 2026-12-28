import { ActionButton, Card, CardFooter, CardHeader, ToggleButton } from "@mulbit/react";

export default function Tones() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <CardHeader title="새벽 바다 걷기" description="토요일 오전 6시, 강릉 안목해변" />
      <CardFooter>
        <ActionButton>신청하기</ActionButton>
        <ToggleButton tone="neutral" defaultPressed>
          시작 전에 알림
        </ToggleButton>
      </CardFooter>
    </Card>
  );
}
