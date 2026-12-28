import { useState } from "react";
import { Accordion, ActionButton, Card } from "@mulbit/react";

const days = [
  { value: "first", title: "첫째 날", plan: "한라산 둘레길을 걷고 동문 시장에서 저녁을 먹어요." },
  { value: "second", title: "둘째 날", plan: "배를 타고 우도에 가요. 마지막 배는 다섯 시예요." },
  { value: "third", title: "셋째 날", plan: "오름에 올라 해를 보고 공항으로 가요." },
];
const all = days.map((day) => day.value);

export default function Controlled() {
  const [open, setOpen] = useState(["first"]);
  const full = open.length === all.length;

  return (
    <Card style={{ width: "min(100%, 440px)", margin: "0 auto", gap: 4 }}>
      <ActionButton
        size="xsmall"
        variant="neutralWeak"
        style={{ alignSelf: "flex-end" }}
        onClick={() => setOpen(full ? [] : all)}
      >
        {full ? "모두 접기" : "모두 펼치기"}
      </ActionButton>
      <Accordion.Root multiple value={open} onValueChange={setOpen}>
        {days.map(({ value, title, plan }) => (
          <Accordion.Item key={value} value={value}>
            <Accordion.Trigger>{title}</Accordion.Trigger>
            <Accordion.Content>{plan}</Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </Card>
  );
}
