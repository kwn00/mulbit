import { ActionButton, GlassSurface, Text, VStack } from "@mulbit/react";

/** The open look, drawn: a picture of a dialog has nothing to close. */
export default function DoNameAction() {
  return (
    <GlassSurface material="thick" elevation="floating" style={{ display: "grid", gap: 20, width: "min(100%, 300px)", padding: "24px 12px 12px", borderRadius: 32 }}>
      <VStack gap="x1_5" style={{ paddingInline: 12 }}>
        <Text textStyle="t6" weight="bold">
          앨범을 삭제할까요?
        </Text>
        <Text tone="onGlassMuted">사진 48장은 보관함에 남아 있어요.</Text>
      </VStack>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <ActionButton variant="neutralWeak">취소</ActionButton>
        <ActionButton variant="criticalSolid">앨범 삭제</ActionButton>
      </div>
    </GlassSurface>
  );
}
