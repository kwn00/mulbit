import { useState } from "react";
import { ActionButton, Card, SearchField, Text } from "@mulbit/react";

export default function DoNextStep() {
  const [word, setWord] = useState("제주 한 달 살기");
  return (
    <Card style={{ width: "min(100%, 290px)" }}>
      <SearchField size="medium" placeholder="숙소 검색" value={word} onValueChange={setWord} />
      <Text textStyle="t4">{word === "제주" ? "숙소 128곳을 찾았어요" : "맞는 숙소가 없어요. 더 짧은 말로 찾아볼까요?"}</Text>
      {word !== "제주" && (
        <ActionButton size="small" variant="neutralWeak" onClick={() => setWord("제주")}>
          "제주"로 찾기
        </ActionButton>
      )}
    </Card>
  );
}
