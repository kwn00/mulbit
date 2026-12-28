import { Card, TextField } from "@mulbit/react";

export default function Description() {
  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <TextField label="받는 사람" placeholder="문패에 적힌 이름" />
      <TextField label="회사 이름" indicator="선택" description="영수증에 함께 적어드려요" />
    </Card>
  );
}
