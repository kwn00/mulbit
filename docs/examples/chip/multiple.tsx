import { useState } from "react";
import { ActionButton, Card, CardHeader, ChipGroup, ChipGroupItem } from "@mulbit/react";

const topics = ["바다", "숲", "오래된 골목", "미술관", "시장", "캠핑", "자전거", "온천"];

export default function Multiple() {
  const [chosen, setChosen] = useState<string[]>(["바다", "오래된 골목"]);

  return (
    <Card padding="large" style={{ width: "min(100%, 360px)" }}>
      <CardHeader title="어떤 여행을 좋아하세요?" description="고른 주제로 첫 화면을 꾸며 드려요" />
      <ChipGroup multiple value={chosen} onValueChange={setChosen} aria-label="좋아하는 주제">
        {topics.map((topic) => (
          <ChipGroupItem key={topic} value={topic}>
            {topic}
          </ChipGroupItem>
        ))}
      </ChipGroup>
      <ActionButton fullWidth>{chosen.length > 0 ? `${chosen.length}개 고르고 시작하기` : "건너뛰기"}</ActionButton>
    </Card>
  );
}
