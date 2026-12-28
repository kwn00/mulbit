import { useState } from "react";
import { Card, TextField } from "@mulbit/react";

export default function ErrorMessage() {
  const [phone, setPhone] = useState("010-1234");
  const [left, setLeft] = useState(true);
  const digits = phone.replace(/\D/g, "").length;

  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <TextField
        label="휴대폰 번호"
        type="tel"
        autoComplete="tel"
        description="배송이 시작되면 문자로 알려드려요"
        value={phone}
        onValueChange={(next) => {
          setPhone(next);
          setLeft(false);
        }}
        onBlur={() => setLeft(true)}
        errorMessage={left && digits !== 11 && "숫자 11자리를 모두 적어주세요"}
      />
    </Card>
  );
}
