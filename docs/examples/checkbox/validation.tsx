import { type FormEvent, useState } from "react";
import { ActionButton, Card, Checkbox, CheckboxGroup } from "@mulbit/react";

export default function Validation() {
  const [reasons, setReasons] = useState<string[]>([]);
  const [error, setError] = useState<string>();

  function submit(event: FormEvent) {
    event.preventDefault();
    setError(reasons.length === 0 ? "이유를 하나 이상 골라주세요" : undefined);
  }

  return (
    <Card padding="large" render={<form onSubmit={submit} />} style={{ width: "min(100%, 340px)" }}>
      <CheckboxGroup
        label="구독을 멈추는 이유"
        name="reason"
        required
        errorMessage={error}
        value={reasons}
        onValueChange={(next) => {
          setReasons(next);
          setError(undefined);
        }}
      >
        <Checkbox value="price" label="가격이 부담돼요" />
        <Checkbox value="rarely" label="자주 쓰지 않아요" />
        <Checkbox value="moved" label="다른 서비스로 옮겼어요" />
      </CheckboxGroup>
      <ActionButton type="submit" variant="neutralWeak" fullWidth>
        의견 보내기
      </ActionButton>
    </Card>
  );
}
