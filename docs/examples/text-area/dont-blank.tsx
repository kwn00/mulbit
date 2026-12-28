import { Card, TextArea } from "@mulbit/react";

export default function DontBlank() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <TextArea size="medium" label="내용" minRows={2} placeholder="내용을 입력하세요" />
    </Card>
  );
}
