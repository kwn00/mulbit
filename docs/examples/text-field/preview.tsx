import { Card, TextField } from "@mulbit/react";

export default function Preview() {
  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <TextField label="이름" autoComplete="name" defaultValue="윤슬" />
      <TextField label="메일" type="email" autoComplete="email" placeholder="name@example.com" description="예약 확인서를 보내드려요" />
    </Card>
  );
}
