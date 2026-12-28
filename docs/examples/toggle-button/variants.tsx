import { Card, CardFooter, CardHeader, HStack, ToggleButton, VStack } from "@mulbit/react";

export default function Variants() {
  return (
    <HStack gap="x8" wrap justify="center">
      <VStack gap="x3" align="center">
        <ToggleButton variant="glass" defaultPressed>
          실시간 교통
        </ToggleButton>
        <ToggleButton variant="glass">자전거 도로</ToggleButton>
      </VStack>
      <Card style={{ width: 300, maxWidth: "100%" }}>
        <CardHeader title="물가의 사진가" description="일요일마다 바다 사진을 올려요" />
        <CardFooter>
          <ToggleButton defaultPressed>새 글 알림</ToggleButton>
          <ToggleButton>즐겨찾기</ToggleButton>
        </CardFooter>
      </Card>
    </HStack>
  );
}
