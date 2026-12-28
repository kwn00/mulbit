import { Card, TextArea } from "@mulbit/react";

const story = `첫째 날은 바다를 보며 걸었어요.
둘째 날은 비가 와서 책방에 오래 있었고요.
셋째 날 아침에야 해가 떴어요.
돌아오는 기차에서는 다들 잠이 들었어요.`;

export default function AutoResize() {
  return (
    <Card style={{ width: "min(100%, 380px)" }}>
      <TextArea label="여행 일기" minRows={2} maxRows={6} defaultValue={story} description="두 줄에서 시작해 여섯 줄까지 늘어나요" />
    </Card>
  );
}
