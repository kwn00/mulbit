import { GlassSurface, Text, VStack } from "@mulbit/react";

/** The open look, drawn: a picture of a popover has nothing to close. */
export default function DoExplain() {
  return (
    <GlassSurface material="thick" elevation="floating" style={{ width: "min(100%, 290px)", padding: 20, borderRadius: 24 }}>
      <VStack gap="x1">
        <Text weight="bold">함께 쓰는 공간이에요</Text>
        <Text textStyle="t4" tone="onGlassMuted">
          사진과 메모, 휴지통에 있는 것까지 더해서 계산해요.
        </Text>
      </VStack>
    </GlassSurface>
  );
}
