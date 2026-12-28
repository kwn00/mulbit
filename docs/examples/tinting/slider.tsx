import { ActionButton, Card, GlassSurface, HStack, Slider, Text, useGlassTinting, VStack } from "@mulbit/react";

export default function TintingSlider() {
  const { tinting, setTinting } = useGlassTinting();

  return (
    <VStack gap="x8" align="center" style={{ width: "min(100%, 400px)" }}>
      <GlassSurface material="thick" elevation="floating" style={{ width: "100%", padding: 24 }}>
        <Text as="p" textStyle="sectionTitle">
          새벽 바다
        </Text>
        <Text as="p" tone="onGlassMuted">
          오전 5시 12분에 해가 떠요
        </Text>
      </GlassSurface>
      <HStack gap="x2" justify="center">
        <ActionButton variant="glass">길 찾기</ActionButton>
        <ActionButton>알림 받기</ActionButton>
      </HStack>
      <Card style={{ width: "100%" }}>
        <Slider
          label="유리의 진하기"
          description="왼쪽은 더 맑고, 오른쪽은 더 진해요"
          min={0}
          max={1}
          step={0.05}
          marks={[{ value: 0.5 }]}
          format={{ style: "percent" }}
          value={tinting}
          onValueChange={setTinting}
          showValue
        />
        <ActionButton variant="ghost" size="small" onClick={() => setTinting(0.5)}>
          처음으로 되돌리기
        </ActionButton>
      </Card>
    </VStack>
  );
}
