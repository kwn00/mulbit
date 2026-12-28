import { useState } from "react";
import { ActionButton, Callout, Card, DateField, TextField } from "@mulbit/react";

const spoken = new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric", timeZone: "UTC" });

export default function Form() {
  const [missing, setMissing] = useState(false);
  const [sent, setSent] = useState("");

  function submit(form: HTMLFormElement) {
    const day = new FormData(form).get("day");
    setMissing(!day);
    setSent(day ? `${spoken.format(new Date(String(day)))}로 신청했어요` : "");
    if (!day) form.querySelector<HTMLElement>("[role=combobox]")?.focus();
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
        <TextField label="이름" name="name" defaultValue="한물결" />
        <DateField
          label="방문할 날"
          name="day"
          placeholder="날짜 선택"
          required
          errorMessage={missing && "자리를 비워둘 수 있게 날짜를 골라주세요"}
          onValueChange={() => setMissing(false)}
        />
        <ActionButton type="submit" size="large" fullWidth>
          방문 신청하기
        </ActionButton>
        {sent && <Callout live="polite" tone="positive" title={sent} description="하루 전에 문자로 알려드려요" />}
      </form>
    </Card>
  );
}
