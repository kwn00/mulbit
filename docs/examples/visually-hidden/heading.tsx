import { Avatar, Card, HStack, Text, VisuallyHidden } from "@mulbit/react";

export default function Heading() {
  return (
    <Card render={<section />} style={{ width: "min(100%, 300px)" }}>
      <VisuallyHidden render={<h3 />}>글쓴이</VisuallyHidden>
      <HStack gap="x3">
        <Avatar alt="" fallback="윤" />
        <Text weight="semibold">윤슬</Text>
      </HStack>
      <Text textStyle="t4" tone="neutralMuted">
        바닷가 마을에서 유리를 굽고 글을 써요.
      </Text>
    </Card>
  );
}
