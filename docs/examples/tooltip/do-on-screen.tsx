import { Card, TextField } from "@mulbit/react";

export default function DoOnScreen() {
  return (
    <Card style={{ width: "min(100%, 300px)" }}>
      <TextField label="비밀번호" type="password" description="숫자를 하나 넣어 8자 이상으로 써주세요" />
    </Card>
  );
}
