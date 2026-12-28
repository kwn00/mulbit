import { ActionButton, GlassSurface, Text, VStack } from "@mulbit/react";

/** The open look, drawn: a picture of a dialog has nothing to close. */
export default function DontThreeAnswers() {
  return (
    <GlassSurface material="thick" elevation="floating" style={{ width: "min(100%, 300px)", padding: 22, borderRadius: 32 }}>
      <VStack gap="x4">
        <VStack gap="x1_5">
          <Text textStyle="t6" weight="bold">
            일정 공유하기
          </Text>
          <Text tone="onGlassMuted">받은 사람은 보기만 할 수 있어요.</Text>
        </VStack>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
          <ActionButton variant="neutralSolid" size="small">
            메일
          </ActionButton>
          <ActionButton variant="neutralSolid" size="small">
            문자
          </ActionButton>
          <ActionButton size="small">링크</ActionButton>
        </div>
      </VStack>
    </GlassSurface>
  );
}
