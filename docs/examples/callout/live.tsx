import { useState } from "react";
import { ActionButton, Callout, Card, TextArea } from "@mulbit/react";

export default function Live() {
  const [memo, setMemo] = useState("바다가 보이는 방으로 잡기. 저녁은 시장에서.");
  const [failed, setFailed] = useState(false);

  return (
    <Card padding="large" style={{ width: "min(100%, 400px)" }}>
      {failed && (
        <Callout
          live="assertive"
          tone="critical"
          title="메모를 저장하지 못했어요"
          description="인터넷 연결이 끊겼어요. 쓴 글은 이 기기에 남아 있어요."
        />
      )}
      <TextArea label="여행 메모" value={memo} onValueChange={setMemo} />
      <ActionButton onClick={() => setFailed(true)}>저장하기</ActionButton>
    </Card>
  );
}
