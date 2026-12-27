import { Card, TextField } from "mulbit";

export default function DoInstruct() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <TextField label="비밀번호" type="password" defaultValue="mulbit" errorMessage="두 글자를 더 적어 8자를 채워주세요" />
    </Card>
  );
}
