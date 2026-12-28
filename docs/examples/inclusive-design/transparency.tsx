import { useEffect, useState } from "react";
import { ActionButton, Card, GlassSurface, HStack, refreshLenses, SegmentedControl, SegmentedControlItem, Text, VStack } from "@mulbit/react";

const looks: Record<string, object> = {
  plain: {},
  reduced: { "data-mulbit-transparency": "reduced" },
  more: { "data-mulbit-contrast": "more" },
};

export default function Transparency() {
  const [look, setLook] = useState("plain");

  // 유리는 <html>의 속성만 스스로 알아챕니다. 일부 영역에 켜고 끌 때는 직접 알려주세요.
  useEffect(refreshLenses, [look]);

  return (
    <VStack gap="x8" align="center" style={{ width: "min(100%, 360px)" }}>
      <VStack gap="x4" {...looks[look]} style={{ width: "100%" }}>
        <GlassSurface material="thick" elevation="floating" style={{ padding: 24 }}>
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
      <Card padding="none" style={{ width: "100%", padding: 8 }}>
        <SegmentedControl aria-label="유리의 모습" size="small" fullWidth value={look} onValueChange={(value) => setLook(String(value))}>
          <SegmentedControlItem value="plain">기본</SegmentedControlItem>
          <SegmentedControlItem value="reduced">투명도 줄임</SegmentedControlItem>
          <SegmentedControlItem value="more">대비 높임</SegmentedControlItem>
        </SegmentedControl>
      </Card>
    </VStack>
  );
}
