import { ActionButton, GlassSurface, Text, VStack } from "@mulbit/react";

/** The open look, drawn: a picture of a dialog has nothing to close. */
export default function DontYesNo() {
  return (
    <GlassSurface material="thick" elevation="floating" style={{ display: "grid", gap: 20, width: "min(100%, 300px)", padding: "24px 12px 12px", borderRadius: 32 }}>
      <VStack gap="x1_5" style={{ paddingInline: 12 }}>
        <Text textStyle="t6" weight="bold">
          정말 삭제하시겠어요?
        </Text>
        <Text tone="onGlassMuted">이 작업을 진행합니다.</Text>
      </VStack>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <ActionButton variant="neutralWeak">아니요</ActionButton>
        <ActionButton variant="criticalSolid">예</ActionButton>
      </div>
    </GlassSurface>
  );
}
