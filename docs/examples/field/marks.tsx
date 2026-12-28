import { Card, TextField } from "@mulbit/react";

export default function Marks() {
  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <TextField label="받는 사람" autoComplete="name" />
      <TextField label="주소" autoComplete="street-address" />
      <TextField label="공동 현관 비밀번호" indicator="선택" description="없으면 경비실에 맡겨드려요" />
    </Card>
  );
}
