import { Card, TextArea } from "@mulbit/react";

export default function States() {
  return (
    <Card style={{ width: "min(100%, 380px)" }}>
      <TextArea label="보낸 문의" readOnly minRows={2} defaultValue="반려견과 함께 묵을 수 있는 방이 있나요?" />
      <TextArea label="추가 문의" disabled minRows={2} placeholder="답변을 받은 뒤에 적을 수 있어요" />
    </Card>
  );
}
