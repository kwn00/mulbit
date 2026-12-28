import { GlassSurface, HStack, Text, VStack } from "@mulbit/react";

export default function Preview() {
  return (
    <GlassSurface material="thick" elevation="floating" style={{ width: "min(100%, 320px)", padding: 24 }}>
      <VStack gap="x5">
        <HStack justify="between" align="start">
          <VStack>
            <Text weight="semibold">태안 꽃지해변</Text>
            <Text textStyle="t4" tone="onGlassMuted">
              갯벌이 넓게 열렸어요
            </Text>
          </VStack>
          <Text textStyle="t12" weight="semibold" style={{ lineHeight: 1 }}>
            24°
          </Text>
        </HStack>
        <svg viewBox="0 0 272 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M1 24C24 0 46 0 69 24S114 48 137 24S182 0 205 24S250 48 271 24" />
          <circle cx="102" cy="42" r="5" fill="currentColor" />
        </svg>
        <HStack justify="between">
          <Text textStyle="t4">지금 간조</Text>
          <Text textStyle="t4" tone="onGlassMuted">
            다음 만조 오후 2시 32분
          </Text>
        </HStack>
      </VStack>
    </GlassSurface>
  );
}
