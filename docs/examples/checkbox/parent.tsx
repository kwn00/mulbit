import { useState } from "react";
import { ActionButton, Card, Checkbox, CheckboxGroup, Divider } from "@mulbit/react";

const all = ["terms", "privacy", "news"];

export default function Parent() {
  const [agreed, setAgreed] = useState(["terms"]);
  const ready = agreed.includes("terms") && agreed.includes("privacy");

  return (
    <Card padding="large" style={{ width: "min(100%, 360px)" }}>
      <CheckboxGroup label="약관 동의" hideLabel allValues={all} value={agreed} onValueChange={setAgreed}>
        <Checkbox parent size="large" label="모두 동의해요" />
        <Divider style={{ alignSelf: "stretch" }} />
        <Checkbox value="terms" label="서비스 이용약관 (필수)" />
        <Checkbox value="privacy" label="개인정보 수집과 이용 (필수)" />
        <Checkbox value="news" label="할인 소식 받기 (선택)" />
      </CheckboxGroup>
      <ActionButton fullWidth disabled={!ready}>
        동의하고 시작하기
      </ActionButton>
    </Card>
  );
}
