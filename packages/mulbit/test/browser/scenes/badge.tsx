import { Badge } from "../../../src/components/badge/index.ts";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { HStack, VStack } from "../../../src/components/stack/index.ts";
import { Text } from "../../../src/components/text/index.ts";
import { CheckCircleIcon } from "../../../src/icons.tsx";

const tones = { neutral: "대기 중", brand: "새 기능", informative: "베타", positive: "승인됨", warning: "곧 만료", critical: "거절됨" } as const;
const variants = ["weak", "solid", "outline", "glass"] as const;

function All() {
  return (
    <VStack gap="x3">
      {variants.map((variant) =>
        (["medium", "small"] as const).map((size) => (
          <HStack key={variant + size} gap="x2" wrap>
            {Object.entries(tones).map(([tone, word]) => (
              <Badge key={tone} tone={tone as keyof typeof tones} variant={variant} size={size}>
                {word}
              </Badge>
            ))}
            <Badge tone="positive" variant={variant} size={size} prefixIcon={<CheckCircleIcon />}>
              인증 완료
            </Badge>
          </HStack>
        )),
      )}
      <HStack gap="x2">
        <Text weight="semibold">제주 바다 산책</Text>
        <Badge size="small" tone="brand">
          모집 중
        </Badge>
      </HStack>
      <div style={{ width: 120 }}>
        <Badge tone="critical">아주 길어서 다 들어가지 않는 말</Badge>
      </div>
    </VStack>
  );
}

export default function Scene() {
  return (
    <VStack gap="x5" align="start" style={{ padding: 24 }}>
      <VStack style={{ padding: 20, borderRadius: 24, background: "var(--mulbit-color-bg-layer-default)" }}>
        <All />
      </VStack>
      <GlassSurface style={{ padding: 20 }}>
        <All />
      </GlassSurface>
      <HStack gap="x2" wrap>
        {variants.map((variant) => (
          <Badge key={variant} variant={variant}>
            사진 위 {variant}
          </Badge>
        ))}
        {Object.entries(tones).map(([tone, word]) => (
          <Badge key={tone} tone={tone as keyof typeof tones} variant="glass">
            {word}
          </Badge>
        ))}
      </HStack>
    </VStack>
  );
}
