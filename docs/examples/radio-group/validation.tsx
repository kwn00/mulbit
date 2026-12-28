import { type FormEvent, useState } from "react";
import { ActionButton, Card, RadioGroup, RadioGroupItem } from "@mulbit/react";

export default function Validation() {
  const [error, setError] = useState<string>();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const chosen = new FormData(event.currentTarget).get("experience");
    setError(chosen ? undefined : "경험에 맞는 것을 하나 골라주세요");
  }

  return (
    <Card padding="large" render={<form noValidate onSubmit={submit} />} style={{ width: "min(100%, 320px)" }}>
      <RadioGroup label="다이빙을 해본 적이 있나요?" name="experience" required errorMessage={error} onValueChange={() => setError(undefined)}>
        <RadioGroupItem value="first" label="처음이에요" />
        <RadioGroupItem value="some" label="몇 번 해봤어요" />
        <RadioGroupItem value="licensed" label="자격증이 있어요" />
      </RadioGroup>
      <ActionButton type="submit" fullWidth>
        다음
      </ActionButton>
    </Card>
  );
}
