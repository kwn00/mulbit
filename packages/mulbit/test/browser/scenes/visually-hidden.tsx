import { useState } from "react";
import { ActionButton } from "../../../src/components/action-button/index.ts";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { HStack, VStack } from "../../../src/components/stack/index.ts";
import { Text } from "../../../src/components/text/index.ts";
import { VisuallyHidden } from "../../../src/components/visually-hidden/index.ts";

const long = "이 문장은 화면에 보이지 않고, 아무리 길어도 화면을 넓히거나 옆에 있는 것을 밀어내지 않아요. ".repeat(4);

/** Nothing is to be seen of the hidden words, not even a gap. The two rows look the same. */
function Prices() {
  return (
    <VStack gap="x3">
      <VisuallyHidden render={<h2 />}>가격</VisuallyHidden>
      <HStack gap="x2">
        <Text render={<del />} tone="neutralMuted">
          <VisuallyHidden>할인 전 가격 </VisuallyHidden>
          32,000원
        </Text>
        <VisuallyHidden>{long}</VisuallyHidden>
        <Text weight="bold">
          <VisuallyHidden>할인 가격 </VisuallyHidden>
          24,000원
        </Text>
      </HStack>
      <HStack gap="x2">
        <Text render={<del />} tone="neutralMuted">
          32,000원
        </Text>
        <Text weight="bold">24,000원</Text>
      </HStack>
    </VStack>
  );
}

export default function Scene() {
  const [count, setCount] = useState(3);
  return (
    <VStack gap="x5" align="start" style={{ padding: 24 }}>
      <VStack style={{ padding: 20, borderRadius: 24, background: "var(--mulbit-color-bg-layer-default)" }}>
        <Prices />
      </VStack>
      <GlassSurface style={{ padding: 20 }}>
        <Prices />
      </GlassSurface>
      <ActionButton variant="glass" onClick={() => setCount(count + 1)}>
        더 찾기
      </ActionButton>
      <VisuallyHidden role="status">{`카페 ${count}곳`}</VisuallyHidden>
    </VStack>
  );
}
