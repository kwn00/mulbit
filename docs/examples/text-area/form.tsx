import { useState } from "react";
import { ActionButton, Callout, Card, countCharacters, TextArea, TextField } from "@mulbit/react";

export default function Form() {
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  function submit(form: HTMLFormElement) {
    const body = String(new FormData(form).get("body")).trim();
    const missing = 20 - countCharacters(body);
    setSent(missing <= 0);
    setError(missing > 0 ? `상황을 알 수 있게 ${missing}자만 더 적어주세요` : "");
    if (missing > 0) form.querySelector("textarea")?.focus();
  }

  return (
    <Card style={{ width: "min(100%, 400px)" }}>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit(event.currentTarget);
        }}
        style={{ display: "grid", gap: 20 }}
      >
        <TextField label="제목" name="title" defaultValue="난방이 켜지지 않아요" />
        <TextArea
          label="내용"
          name="body"
          description="방 번호와 언제부터 그랬는지 알려주세요"
          errorMessage={error}
          maxCount={500}
          required
        />
        <ActionButton type="submit" size="large" fullWidth>
          문의 보내기
        </ActionButton>
        {sent && <Callout live="polite" tone="positive" title="문의를 보냈어요" description="보통 한 시간 안에 답해드려요" />}
      </form>
    </Card>
  );
}
