import { ActionButton, GlassSurface, HStack, Text, VStack } from "@mulbit/react";

/** The open look, drawn: a picture of a popover has nothing to close. */
export default function DontDecide() {
  return (
    <GlassSurface material="thick" elevation="floating" style={{ width: "min(100%, 290px)", padding: 20, borderRadius: 24 }}>
      <VStack gap="x3">
        <VStack gap="x1">
          <Text weight="bold">사진 12장을 삭제할까요?</Text>
          <Text textStyle="t4" tone="onGlassMuted">
            삭제한 사진은 되돌릴 수 없어요.
          </Text>
        </VStack>
        <HStack gap="x2" justify="end">
          <ActionButton variant="neutralWeak" size="small">
            취소
          </ActionButton>
          <ActionButton variant="criticalSolid" size="small">
            삭제
          </ActionButton>
        </HStack>
      </VStack>
    </GlassSurface>
  );
}
