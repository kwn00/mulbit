import { useState } from "react";
import { Chip, HStack, SearchField, VStack } from "@mulbit/react";

const suggestions = ["조용한 해변", "아이와 가기 좋은 숲", "해 지는 카페", "반려견 산책길"];

export default function Suggestions() {
  const [query, setQuery] = useState("");

  return (
    <VStack gap="x4" style={{ width: "min(100%, 400px)" }}>
      <SearchField variant="glass" placeholder="어디로 떠날까요?" value={query} onValueChange={setQuery} />
      <HStack gap="x2" wrap justify="center">
        {suggestions.map((each) => (
          <Chip key={each} variant="glass" onClick={() => setQuery(each)}>
            {each}
          </Chip>
        ))}
      </HStack>
    </VStack>
  );
}
