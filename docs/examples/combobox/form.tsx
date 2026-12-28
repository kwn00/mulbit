import { useState } from "react";
import { ActionButton, Callout, Card, ComboboxField, TextField } from "@mulbit/react";

const names = "국어국문 기계공학 경영 경제 간호 건축 물리 문헌정보 법학 사회 산업디자인 생명과학 수학 심리 역사 영어영문 음악 전자공학 정치외교 조경 철학 컴퓨터공학 통계 화학";
const majors = names.split(" ").map((name) => ({ value: name, label: `${name}과` }));

export default function Form() {
  const [missing, setMissing] = useState(false);
  const [sent, setSent] = useState("");

  function submit(form: HTMLFormElement) {
    const major = new FormData(form).get("major");
    setMissing(!major);
    setSent(major ? `${major}과로 신청했어요` : "");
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
