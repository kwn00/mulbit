import { ActionButton, GlassSurface, Text, VStack } from "@mulbit/react";

/** The open look, drawn: a picture of a dialog has nothing to close. */
export default function Thumbnail() {
  return (
    <GlassSurface material="thick" elevation="floating" style={{ display: "grid", gap: 14, width: 228, padding: "18px 10px 10px", borderRadius: 28 }}>
      <VStack gap="x0_5" style={{ paddingInline: 10 }}>
        <Text weight="bold">사진을 삭제할까요?</Text>
        <Text textStyle="t4" tone="onGlassMuted">
          삭제하면 되돌릴 수 없어요.
        </Text>
      </VStack>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <ActionButton variant="neutralWeak" size="small">
          취소
        </ActionButton>
        <ActionButton variant="criticalSolid" size="small">
          삭제
        </ActionButton>
      </div>
    </GlassSurface>
  );
}
