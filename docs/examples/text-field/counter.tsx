import { Card, TextField } from "@mulbit/react";

export default function Counter() {
  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <TextField label="모임 이름" maxCount={20} defaultValue="수요일 저녁 한강 달리기" />
      <TextField label="한 줄 소개" maxCount={20} defaultValue="천천히 달리고 오래 이야기하는 모임이에요" />
    </Card>
  );
}
