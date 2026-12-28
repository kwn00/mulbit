import { useState } from "react";
import { Card, Checkbox, TextField } from "@mulbit/react";

export default function Controlled() {
  const [same, setSame] = useState(true);

  return (
    <Card padding="large" style={{ width: "min(100%, 360px)" }}>
      <TextField label="받는 주소" defaultValue="제주시 한림읍 협재로 12" />
      <Checkbox checked={same} onCheckedChange={setSame} label="영수증도 이 주소로 받을게요" />
      {!same && <TextField label="영수증 받을 주소" placeholder="도로명 주소" />}
    </Card>
  );
}
