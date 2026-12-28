import { ActionButton, GlassSurface, HStack, Text, VStack } from "@mulbit/react";

/** The open look, drawn: a picture of a sheet has nothing to swipe away. */
export default function Thumbnail() {
  return (
    <GlassSurface
      material="thick"
      elevation="floating"
      style={{ position: "absolute", bottom: 10, left: "50%", display: "grid", gap: 10, width: 232, marginLeft: -116, padding: "18px 14px 14px", borderRadius: 30 }}
    >
      <div style={{ position: "absolute", top: 7, left: "50%", width: 30, height: 4, marginLeft: -15, borderRadius: 99, background: "var(--mulbit-color-fg-on-glass)", opacity: 0.3 }} />
      <VStack gap="x1_5" style={{ paddingInline: 6 }}>
        <Text weight="bold">가까운 산책로</Text>
        <HStack justify="between">
          <Text textStyle="t4">물안개 전망대</Text>
          <Text textStyle="t4" tone="onGlassMuted">
            0.4km
          </Text>
        </HStack>
        <HStack justify="between">
          <Text textStyle="t4">초록 온실</Text>
          <Text textStyle="t4" tone="onGlassMuted">
            0.8km
          </Text>
        </HStack>
      </VStack>
      <ActionButton size="small" fullWidth>
        지도에서 보기
      </ActionButton>
    </GlassSurface>
  );
}
