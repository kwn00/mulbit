import { Card, SearchField, Text } from "@mulbit/react";

export default function Variants() {
  return (
    <div style={{ display: "grid", gap: 24, width: "min(100%, 380px)" }}>
      <SearchField variant="glass" placeholder="지도에서 찾기" />
      <Card>
        <Text textStyle="t6" weight="semibold">
          설정
        </Text>
        <SearchField variant="filled" placeholder="알림, 화면, 언어 검색" />
      </Card>
    </div>
  );
}
