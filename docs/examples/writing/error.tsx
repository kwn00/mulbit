import { useState } from "react";
import { ActionButton, Card, TextField } from "@mulbit/react";

function whatToDo(mail: string) {
  if (!mail) return "초대장을 받을 메일 주소를 적어주세요";
  if (!mail.includes("@")) return "@를 포함해 끝까지 적어주세요";
  return undefined;
}

export default function Invite() {
  const [mail, setMail] = useState("yunseul");
  const [checked, setChecked] = useState(true);

  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <TextField
        label="메일 주소"
        type="email"
        value={mail}
        onValueChange={(next) => {
          setMail(next);
          setChecked(false);
        }}
        description="초대장은 바로 도착해요"
        errorMessage={checked && whatToDo(mail)}
      />
      <ActionButton fullWidth onClick={() => setChecked(true)}>
        초대장 보내기
      </ActionButton>
    </Card>
  );
}
