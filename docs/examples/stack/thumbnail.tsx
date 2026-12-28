import { GlassSurface, HStack, VStack } from "@mulbit/react";

const block = (flex: number, color = "brand-solid") => (
  <div style={{ flex, height: 32, borderRadius: 10, background: `var(--mulbit-color-bg-${color})` }} />
);

export default function Thumbnail() {
  return (
    <GlassSurface style={{ width: 208, padding: 16 }}>
      <VStack gap="x2">
        <HStack gap="x2">
          {block(2)}
          {block(1, "on-glass-raised")}
        </HStack>
        <HStack gap="x2">
          {block(1, "on-glass-raised")}
          {block(1, "on-glass-raised")}
          {block(1, "on-glass-raised")}
        </HStack>
      </VStack>
    </GlassSurface>
  );
}
