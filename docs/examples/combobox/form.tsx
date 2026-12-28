import { useState } from "react";
import { ActionButton, Callout, Card, ComboboxField, TextField } from "@mulbit/react";

const names = "간호학과 건축학과 경영학과 경제학과 국어국문학과 기계공학과 문헌정보학과 물리학과 법학과 사회학과 산업디자인학과 생명과학과 수학과 심리학과 역사학과 영어영문학과 음악학과 전자공학과 정치외교학과 조경학과 철학과 컴퓨터공학과 통계학과 화학과";
const majors = names.split(" ").map((name) => ({ value: name, label: name }));

export default function Form() {
  const [missing, setMissing] = useState(false);
  const [sent, setSent] = useState("");

  function submit(form: HTMLFormElement) {
    const major = new FormData(form).get("major");
    setMissing(!major);
    setSent(major ? `${major}로 신청했어요` : "");
    if (!major) form.querySelector<HTMLElement>("[role=combobox]")?.focus();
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
        <ComboboxField
          label="학과"
          name="major"
          options={majors}
          placeholder="학과 이름"
          required
          errorMessage={missing && "좌석을 나눌 수 있게 학과를 골라주세요"}
          onValueChange={() => setMissing(false)}
        />
        <ActionButton type="submit" size="large" fullWidth>
          졸업식 신청하기
        </ActionButton>
        {sent && <Callout live="polite" tone="positive" title={sent} description="좌석은 문자로 알려드려요" />}
      </form>
    </Card>
  );
}
