import { useEffect, useState } from "react";
import { ActionButton, Card, GlassSurface, HStack, refreshLenses, Switch, Text, VStack } from "mulbit";

export default function Transparency() {
  const [reduced, setReduced] = useState(false);

  // 렌즈는 <html>의 변화만 스스로 알아챕니다. 일부 영역에 켜고 끌 때는 직접 알려주세요.
  useEffect(refreshLenses, [reduced]);

  return (
    <VStack gap="x8" align="center" style={{ width: "min(100%, 360px)" }}>
      <VStack gap="x4" data-mulbit-transparency={reduced ? "reduced" : undefined} style={{ width: "100%" }}>
        <GlassSurface elevation="floating" style={{ padding: 24 }}>
          <VStack gap="x1">
            <Text textStyle="sectionTitle">저녁 산책</Text>
            <Text tone="onGlassMuted">3.2km를 41분 동안 걸었어요</Text>
          </VStack>
        </GlassSurface>
        <HStack gap="x2" justify="center">
          <ActionButton variant="glass">경로 보기</ActionButton>
          <ActionButton>다시 걷기</ActionButton>
        </HStack>
      </VStack>
      <Card style={{ width: "100%" }}>
        <Switch
          label="투명도 줄이기"
          description="유리를 불투명한 면으로 바꿔요"
          labelPosition="start"
          checked={reduced}
          onCheckedChange={setReduced}
        />
      </Card>
    </VStack>
  );
}
