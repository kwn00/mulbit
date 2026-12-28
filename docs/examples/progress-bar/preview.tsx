import { ActionButton, GlassSurface, HStack, ProgressBar, Text } from "@mulbit/react";

export default function Preview() {
  return (
    <GlassSurface material="regular" elevation="floating" style={{ width: "min(100%, 380px)", padding: "20px 24px 16px", borderRadius: 32 }}>
      <ProgressBar label="휴가 사진 올리는 중" value={64} showValue />
      <HStack justify="between" style={{ marginTop: 8 }}>
        <Text textStyle="t4" tone="neutralMuted">
          24장 중 15장, 1분쯤 남았어요
        </Text>
        <ActionButton variant="ghost" size="small" style={{ marginInlineEnd: -12 }}>
          그만두기
        </ActionButton>
      </HStack>
    </GlassSurface>
  );
}
