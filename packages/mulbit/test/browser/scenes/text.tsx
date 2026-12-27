import { Divider } from "../../../src/components/divider/index.ts";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { Icon } from "../../../src/components/icon/index.ts";
import { HStack, VStack } from "../../../src/components/stack/index.ts";
import { Text } from "../../../src/components/text/index.ts";
import { CheckCircleIcon, InfoCircleIcon, SearchIcon } from "../../../src/icons.tsx";

const tones = ["neutral", "neutralMuted", "neutralSubtle", "brand", "informative", "positive", "warning", "critical"] as const;
const long = "바람이 잔잔한 날에는 물 위에 하늘이 그대로 비치고, 그 사이로 작은 물고기 떼가 천천히 지나갑니다. 가만히 앉아 있으면 시간이 어떻게 흐르는지 잊게 돼요.";

function Tones() {
  return (
    <VStack gap="x1">
      {tones.map((tone) => (
        <Text key={tone} tone={tone} weight="medium">
          {tone} 물빛이 어린 글자
        </Text>
      ))}
    </VStack>
  );
}

export default function Scene() {
  return (
    <HStack align="start" wrap gap="x6" style={{ padding: 24 }}>
      <VStack gap="x3" style={{ width: 380, maxWidth: "100%", padding: 24, borderRadius: 24, background: "var(--mulbit-color-bg-layer-default)" }}>
        <Text as="h1" textStyle="screenTitle">
          오늘 바다의 물빛은 어떤가요, 함께 걸어볼까요
        </Text>
        <Text as="h2" textStyle="sectionTitle">
          물때와 바람
        </Text>
        <Text as="p" textStyle="articleBody">
          {long}
        </Text>
        <Text as="p" textStyle="articleNote" tone="neutralMuted">
          국립해양조사원, 오늘 오전 6시 기준
        </Text>
        <Divider />
        <Text maxLines={1}>한 줄: {long}</Text>
        <Text as="p" maxLines={2} tone="neutralMuted" textStyle="t4">
          두 줄: {long}
        </Text>
        <Divider tone="subtle" inset />
        <HStack gap="x2">
          <Text textStyle="t3" tone="neutralMuted">
            제주 서귀포
          </Text>
          <Divider orientation="vertical" inset />
          <Text textStyle="t3" tone="neutralMuted">
            3시간 전
          </Text>
          <Divider orientation="vertical" inset />
          <Text textStyle="t3" tone="neutralMuted">
            조회 1,204
          </Text>
        </HStack>
        <HStack gap="x3">
          <Icon size="small">
            <SearchIcon />
          </Icon>
          <Icon>
            <SearchIcon />
          </Icon>
          <Icon size="large" label="검색">
            <SearchIcon />
          </Icon>
          <Text tone="positive" weight="semibold">
            <Icon size="inherit">
              <CheckCircleIcon />
            </Icon>{" "}
            예약이 끝났어요
          </Text>
        </HStack>
        <Text textStyle="t9" weight="bold">
          <Icon size="inherit">
            <InfoCircleIcon />
          </Icon>{" "}
          큰 글자와 아이콘
        </Text>
      </VStack>
      <VStack gap="x5">
        <VStack style={{ padding: 20, borderRadius: 24, background: "var(--mulbit-color-bg-layer-default)" }}>
          <Tones />
        </VStack>
        <GlassSurface style={{ padding: 20 }}>
          <Tones />
        </GlassSurface>
        <GlassSurface material="brand" style={{ padding: 20 }}>
          <Text tone="inherit" weight="semibold">
            색유리 위의 글자
          </Text>
        </GlassSurface>
      </VStack>
    </HStack>
  );
}
