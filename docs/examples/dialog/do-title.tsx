import { ActionButton, GlassSurface, Text, TextField, VStack } from "@mulbit/react";

/** The open look, drawn: a picture of a dialog has nothing to close. */
export default function DoTitle() {
  return (
    <GlassSurface material="thick" elevation="floating" style={{ width: "min(100%, 300px)", padding: 22, borderRadius: 32 }}>
      <VStack gap="x4">
        <Text textStyle="t6" weight="bold">
          앨범 이름 바꾸기
        </Text>
        <TextField aria-label="이름" size="medium" defaultValue="여름 바다" />
        <ActionButton>저장하기</ActionButton>
      </VStack>
    </GlassSurface>
  );
}
