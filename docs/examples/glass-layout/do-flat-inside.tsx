import { ActionButton, GlassSurface, HStack, Text } from "@mulbit/react";

export default function DoFlatInside() {
  return (
    <GlassSurface material="thick" elevation="floating" style={{ width: "min(100%, 270px)", padding: 20 }}>
      <Text as="p" weight="semibold">
        파도 소리
      </Text>
      <Text as="p" textStyle="t4" tone="onGlassMuted">
        30분 동안 들려줘요
      </Text>
      <HStack gap="x2" style={{ marginTop: 16 }}>
        <ActionButton variant="neutralWeak" size="small">
          멈춤
        </ActionButton>
        <ActionButton variant="neutralWeak" size="small">
          10분 더
        </ActionButton>
      </HStack>
    </GlassSurface>
  );
}
