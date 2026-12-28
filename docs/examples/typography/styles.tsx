import { Divider, Text } from "@mulbit/react";

export default function Styles() {
  return (
    <div style={{ width: "min(100%, 440px)" }}>
      <Text as="h2" textStyle="screenTitle">
        이번 주 물때
      </Text>
      <Text as="p" textStyle="articleBody" style={{ marginTop: 12 }}>
        보름이 가까워서 물이 많이 들고 많이 빠져요. 갯벌에 나간다면 물이 가장 낮은 시각보다 한 시간 먼저 돌아오세요.
      </Text>
      <Divider style={{ marginBlock: 24 }} />
      <Text as="h3" textStyle="sectionTitle">
        토요일
      </Text>
      <Text as="p" textStyle="articleBody" style={{ marginTop: 6 }}>
        오전 10시 20분에 물이 가장 낮아요.
      </Text>
      <Text as="p" textStyle="articleNote" tone="neutralMuted" style={{ marginTop: 6 }}>
        날씨에 따라 10분쯤 달라질 수 있어요.
      </Text>
    </div>
  );
}
