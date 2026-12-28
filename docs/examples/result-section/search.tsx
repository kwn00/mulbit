import { useState } from "react";
import { Card, List, ListItem, ResultSection, SearchField, VisuallyHidden, VStack } from "@mulbit/react";

const places = [
  { name: "물빛 서점", area: "바닷가 골목" },
  { name: "물결 찻집", area: "등대 아래" },
  { name: "숲속 빵집", area: "언덕 위" },
];

export default function Search() {
  const [word, setWord] = useState("수영장");
  const found = places.filter(({ name }) => name.includes(word.trim()));

  return (
    <VStack gap="x3" style={{ width: "min(100%, 360px)" }}>
      <SearchField aria-label="장소 검색" placeholder="물빛, 숲, 빵집" value={word} onValueChange={setWord} />
      <VisuallyHidden role="status">{found.length ? `${found.length}곳을 찾았어요` : "맞는 곳이 없어요"}</VisuallyHidden>
      <Card padding="none" style={{ minHeight: 216 }}>
        {found.length ? (
          <List aria-label="검색 결과">
            {found.map(({ name, area }) => (
              <ListItem key={name} title={name} description={area} />
            ))}
          </List>
        ) : (
          <ResultSection
            size="medium"
            title={`‘${word}’에 맞는 곳이 없어요`}
            description="더 짧은 낱말로 찾거나 이름의 일부만 써 보세요."
          />
        )}
      </Card>
    </VStack>
  );
}
