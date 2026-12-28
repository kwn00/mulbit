import { useState } from "react";
import { Card, countCharacters, TextArea } from "@mulbit/react";

const limit = 60;

export default function Counter() {
  const [text, setText] = useState("3층이지만 계단이 넓어서 짐을 옮기기 어렵지 않았어요. 창을 열면 바로 바다가 보이고, 아침에는 새소리에 눈을 떴어요.");

  return (
    <Card style={{ width: "min(100%, 380px)" }}>
      <TextArea
        label="한 줄 후기"
        value={text}
        onValueChange={setText}
        maxCount={limit}
        errorMessage={countCharacters(text) > limit && "목록에 다 보이도록 조금만 줄여주세요"}
      />
    </Card>
  );
}
