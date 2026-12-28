import { useState } from "react";
import { Card, List, ListItem, SearchField, Text } from "@mulbit/react";

const trails = [
  { name: "올레 7코스", about: "서귀포 해안, 17.6km" },
  { name: "한라산 영실", about: "가을 단풍, 5.8km" },
  { name: "사려니숲길", about: "삼나무 그늘, 10km" },
];

export default function Filter() {
  const [word, setWord] = useState("");
  const found = trails.filter(({ name, about }) => `${name} ${about}`.includes(word.trim()));

  return (
    <Card style={{ width: "min(100%, 380px)", minHeight: 352 }}>
      <SearchField size="medium" placeholder="길 이름이나 풍경으로 찾기" value={word} onValueChange={setWord} />
      <Text role="status" textStyle="t4" tone="neutralMuted">
        {found.length ? `산책길 ${found.length}곳` : `"${word}"에 맞는 길이 없어요. "숲"이나 "해안"처럼 짧게 찾아보세요.`}
      </Text>
      <List bleed>
        {found.map(({ name, about }) => (
          <ListItem key={name} title={name} description={about} />
        ))}
      </List>
    </Card>
  );
}
