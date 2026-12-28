import { useState } from "react";
import { ActionButton, Callout, Card, countCharacters, TextField } from "@mulbit/react";

export default function Form() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sentTo, setSentTo] = useState("");

  function submit(form: HTMLFormElement) {
    const data = new FormData(form);
    const nickname = String(data.get("nickname"));
    const email = String(data.get("email"));
    const found: Record<string, string> = {};
    if (countCharacters(nickname) > 10) found.nickname = "10자 안으로 줄여주세요";
    if (!/^\S+@\S+\.\S+$/.test(email)) found.email = "name@example.com처럼 적어주세요";
    setErrors(found);
    setSentTo(Object.keys(found).length ? "" : email);
    // 고칠 곳이 있으면 첫 번째 칸으로 데려갑니다.
    form.querySelector<HTMLInputElement>(`[name="${Object.keys(found)[0]}"]`)?.focus();
  }

  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit(event.currentTarget);
        }}
        style={{ display: "grid", gap: 20 }}
      >
        <TextField label="부를 이름" name="nickname" maxCount={10} errorMessage={errors.nickname} />
        <TextField label="메일" name="email" type="email" autoComplete="email" required errorMessage={errors.email} />
        <ActionButton type="submit" size="large" fullWidth>
          초대장 받기
        </ActionButton>
        {sentTo && <Callout live="polite" tone="positive" title="초대장을 보냈어요" description={`${sentTo} 메일함을 열어보세요`} />}
      </form>
    </Card>
  );
}
