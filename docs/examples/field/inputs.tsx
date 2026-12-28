import { type FormEvent, useState } from "react";
import { ActionButton, Card, Checkbox, CheckboxGroup, SelectField, TextField } from "@mulbit/react";

const times = [
  { value: "10", label: "오전 10시" },
  { value: "14", label: "오후 2시" },
  { value: "17", label: "오후 5시" },
];

export default function Inputs() {
  const [asked, setAsked] = useState(false);
  const [name, setName] = useState("");
  const [time, setTime] = useState("");
  const [gear, setGear] = useState<string[]>([]);

  function submit(event: FormEvent) {
    event.preventDefault();
    setAsked(true);
  }

  return (
    <Card render={<form noValidate onSubmit={submit} />} style={{ width: "min(100%, 360px)" }}>
      <TextField label="이름" name="name" value={name} onValueChange={setName} errorMessage={asked && !name && "예약하는 분의 이름을 적어주세요"} />
      <SelectField label="시간" name="time" options={times} placeholder="시간 고르기" value={time} onValueChange={setTime} errorMessage={asked && !time && "들어갈 시간을 골라주세요"} />
      <CheckboxGroup label="빌릴 장비" indicator="선택" name="gear" orientation="horizontal" value={gear} onValueChange={setGear} description="현장에서 바로 드려요">
        <Checkbox value="suit" label="슈트" />
        <Checkbox value="mask" label="물안경" />
        <Checkbox value="fins" label="오리발" />
      </CheckboxGroup>
      <ActionButton type="submit" fullWidth>
        강습 예약
      </ActionButton>
    </Card>
  );
}
