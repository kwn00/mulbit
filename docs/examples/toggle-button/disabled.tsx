import { Card, CardFooter, CardHeader, ToggleButton } from "@mulbit/react";

export default function Disabled() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <CardHeader title="새벽 바다 걷기" description="끝난 모임이라 알림을 바꿀 수 없어요" />
      <CardFooter>
        <ToggleButton disabled defaultPressed>
          시작 전에 알림
        </ToggleButton>
        <ToggleButton disabled>후기 알림</ToggleButton>
      </CardFooter>
    </Card>
  );
}
