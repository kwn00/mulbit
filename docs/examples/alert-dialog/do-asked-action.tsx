import { ActionButton, GlassSurface, Text, VStack } from "@mulbit/react";

/** The open look, drawn: a picture of a dialog has nothing to close. */
export default function DoAskedAction() {
  return (
    <GlassSurface material="thick" elevation="floating" style={{ display: "grid", gap: 20, width: "min(100%, 300px)", padding: "24px 12px 12px", borderRadius: 32 }}>
      <VStack gap="x1_5" style={{ paddingInline: 12 }}>
        <Text textStyle="t6" weight="bold">
          구독을 그만둘까요?
        </Text>
        <Text tone="onGlassMuted">이번 달 말까지는 그대로 쓸 수 있어요.</Text>
      </VStack>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <ActionButton variant="neutralWeak">계속 쓰기</ActionButton>
        <ActionButton variant="criticalSolid">구독 그만두기</ActionButton>
      </div>
    </GlassSurface>
  );
}
