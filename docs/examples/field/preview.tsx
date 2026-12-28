import { useState } from "react";
import { Card, Field, HStack, Text, TextField } from "@mulbit/react";

export default function Preview() {
  const [from, setFrom] = useState("4");
  const [to, setTo] = useState("9");
  const crossed = from !== "" && to !== "" && Number(from) > Number(to);

  return (
    <Card style={{ width: "min(100%, 400px)" }}>
      <Field group label="하룻밤 가격" description="세금을 더한 금액이에요" errorMessage={crossed && "최고 가격을 최저 가격보다 높게 적어주세요"}>
        <HStack role="group" aria-label="하룻밤 가격" gap="x2">
          <TextField aria-label="최저 가격" inputMode="numeric" suffix="만 원" value={from} onValueChange={setFrom} />
          <Text tone="neutralMuted" aria-hidden>
            ~
          </Text>
          <TextField aria-label="최고 가격" inputMode="numeric" suffix="만 원" value={to} onValueChange={setTo} invalid={crossed} />
        </HStack>
      </Field>
    </Card>
  );
}
