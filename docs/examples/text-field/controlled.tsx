import { useState } from "react";
import { Card, TextField } from "@mulbit/react";

export default function Controlled() {
  const [code, setCode] = useState("");

  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <TextField
        label="인증 번호"
        inputMode="numeric"
        autoComplete="one-time-code"
        value={code}
        onValueChange={(next) => setCode(next.replace(/\D/g, "").slice(0, 6))}
        description={code.length < 6 ? `숫자 ${6 - code.length}자리가 남았어요` : "모두 적었어요"}
      />
    </Card>
  );
}
