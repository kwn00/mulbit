import { Card, TextField } from "@mulbit/react";

export default function DoOneField() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <TextField label="휴대폰 번호" type="tel" autoComplete="tel" defaultValue="010-1234-5678" />
    </Card>
  );
}
