import { useState } from "react";
import { Card, TextField } from "@mulbit/react";

export default function Inputs() {
  const [phone, setPhone] = useState("010-1234");
  const digits = phone.replace(/\D/g, "").length;

  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <TextField label="예약 번호" readOnly defaultValue="MB-20418" />
      <TextField
        label="휴대폰 번호"
        type="tel"
        value={phone}
        onValueChange={setPhone}
        errorMessage={digits !== 11 && "숫자 11자리를 모두 적어주세요"}
      />
      <TextField label="할인 코드" disabled placeholder="코드 입력" description="특가 객실에는 쓸 수 없어요" />
    </Card>
  );
}
