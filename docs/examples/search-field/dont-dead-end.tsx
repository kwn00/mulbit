import { Card, SearchField, Text } from "@mulbit/react";

export default function DontDeadEnd() {
  return (
    <Card style={{ width: "min(100%, 290px)" }}>
      <SearchField size="medium" placeholder="숙소 검색" defaultValue="제주 한 달 살기" />
      <Text textStyle="t4">검색 결과 0건</Text>
    </Card>
  );
}
