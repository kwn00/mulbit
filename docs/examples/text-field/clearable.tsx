import { Card, TextField } from "@mulbit/react";

export default function Clearable() {
  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <TextField label="여행 이름" defaultValue="셋이서 떠나는 강릉" clearable />
    </Card>
  );
}
