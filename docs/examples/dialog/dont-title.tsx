import { ActionButton, GlassSurface, Text, TextField, VStack } from "@mulbit/react";

/** The open look, drawn: a picture of a dialog has nothing to close. */
export default function DontTitle() {
  return (
    <GlassSurface material="thick" elevation="floating" style={{ width: "min(100%, 300px)", padding: 22, borderRadius: 32 }}>
      <VStack gap="x4">
        <Text textStyle="t6" weight="bold">
          설정
        </Text>
        <TextField aria-label="이름" size="medium" defaultValue="여름 바다" />
        <ActionButton>확인</ActionButton>
      </VStack>
    </GlassSurface>
  );
}
