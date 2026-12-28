import { useState } from "react";
import { ActionButton, Callout, Card, SelectField, TextField } from "@mulbit/react";

const topics = [
  { value: "booking", label: "예약을 바꾸거나 취소하고 싶어요" },
  { value: "refund", label: "환불이 늦어지고 있어요" },
  { value: "room", label: "방에 문제가 있어요" },
  { value: "receipt", label: "영수증이 필요해요" },
  { value: "other", label: "다른 이야기예요" },
];

export default function Form() {
  const [missing, setMissing] = useState(false);
  const [sent, setSent] = useState("");

  function submit(form: HTMLFormElement) {
    const topic = topics.find(({ value }) => value === new FormData(form).get("topic"));
    setMissing(!topic);
    setSent(topic ? `"${topic.label}"로 접수했어요` : "");
    if (!topic) form.querySelector<HTMLElement>("[role=combobox]")?.focus();
  }

  return (
    <Card style={{ width: "min(100%, 380px)" }}>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit(event.currentTarget);
        }}
        style={{ display: "grid", gap: 20 }}
      >
        <TextField label="예약 번호" name="booking" defaultValue="MB-2047-0319" />
        <SelectField
          label="문의 종류"
          name="topic"
          options={topics}
          placeholder="종류 선택"
          required
          errorMessage={missing && "답할 사람을 찾을 수 있게 종류를 골라주세요"}
          onValueChange={() => setMissing(false)}
        />
        <ActionButton type="submit" size="large" fullWidth>
          문의 남기기
        </ActionButton>
        {sent && <Callout live="polite" tone="positive" title={sent} description="오늘 안에 답해드려요" />}
      </form>
    </Card>
  );
}
