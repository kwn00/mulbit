import { Card, TextField } from "@mulbit/react";

export default function DontSplit() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, alignItems: "end" }}>
        <TextField label="휴대폰 번호" size="medium" type="tel" defaultValue="010" />
        <TextField aria-label="가운데 네 자리" size="medium" type="tel" defaultValue="1234" />
        <TextField aria-label="마지막 네 자리" size="medium" type="tel" defaultValue="5678" />
      </div>
    </Card>
  );
}
