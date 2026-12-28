import { Card, TextField } from "@mulbit/react";

export default function DontBlame() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <TextField label="비밀번호" type="password" defaultValue="@mulbit/react" errorMessage="잘못된 형식입니다" />
    </Card>
  );
}
