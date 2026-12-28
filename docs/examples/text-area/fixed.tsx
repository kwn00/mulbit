import { Card, TextArea } from "@mulbit/react";

const terms = `객실에서는 불을 피울 수 없어요. 바비큐는 마당에 있는 화로를 써주세요.
밤 10시부터는 이웃을 위해 조용히 지내주세요.
나가실 때 창문을 닫고 열쇠는 우편함에 넣어주세요.
두고 간 물건은 한 달 동안 보관해요.`;

export default function Fixed() {
  return (
    <Card style={{ width: "min(100%, 380px)" }}>
      <TextArea label="손님에게 보낼 안내" autoResize={false} minRows={4} defaultValue={terms} />
    </Card>
  );
}
