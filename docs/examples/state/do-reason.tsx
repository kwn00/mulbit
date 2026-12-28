import { ActionButton, Card, Text } from "@mulbit/react";

export default function DoReason() {
  return (
    <Card style={{ width: 260 }}>
      <ActionButton fullWidth disabled aria-describedby="reason">
        예약하기
      </ActionButton>
      <Text id="reason" textStyle="t4" tone="neutralMuted" align="center">
        오늘 자리는 모두 찼어요. 내일 오전 10시에 다시 열려요.
      </Text>
    </Card>
  );
}
