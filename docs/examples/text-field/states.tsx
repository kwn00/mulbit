import { Card, TextField } from "@mulbit/react";

export default function States() {
  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <TextField label="예약 번호" readOnly defaultValue="MB-2047-0319" />
      <TextField label="할인 코드" disabled placeholder="결제한 뒤에는 넣을 수 없어요" />
    </Card>
  );
}
