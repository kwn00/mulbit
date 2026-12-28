import { Badge, Card, CardHeader, HStack } from "@mulbit/react";

const tags = ["무료 주차", "샤워실", "장비 대여", "얕은 물", "안전 요원", "반려견과 함께", "해 지는 풍경", "찻집"];

export default function Wrap() {
  return (
    <Card style={{ width: "min(100%, 320px)" }}>
      <CardHeader title="협재 해변" description="다녀온 사람들이 남긴 말이에요" />
      <HStack gap="x2" wrap>
        {tags.map((tag) => (
          <Badge key={tag}>{tag}</Badge>
        ))}
      </HStack>
    </Card>
  );
}
