import { useState } from "react";
import { Card, CardHeader, Chip, HStack } from "@mulbit/react";

const Plus = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
);
const places = ["서촌", "북촌", "성수", "연남", "후암"];

export default function Removable() {
  const [chosen, setChosen] = useState(["서촌", "북촌", "성수"]);
  const next = places.find((place) => !chosen.includes(place));

  return (
    <Card padding="large" style={{ width: "min(100%, 340px)" }}>
      <CardHeader title="들를 곳" description="더한 순서대로 길을 이어 드려요" />
      <HStack gap="x2" wrap>
        {chosen.map((place) => (
          <Chip key={place} onRemove={() => setChosen(chosen.filter((each) => each !== place))}>
            {place}
          </Chip>
        ))}
        {next && (
          <Chip prefixIcon={Plus} onClick={() => setChosen([...chosen, next])}>
            {next} 추가
          </Chip>
        )}
      </HStack>
    </Card>
  );
}
