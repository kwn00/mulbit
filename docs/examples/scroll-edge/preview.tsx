import { ChipGroup, ChipGroupItem, ScrollEdge, Text } from "@mulbit/react";

const photos = [
  ["reef", "물속에 비친 빛", "얕은 바다, 오후 1시"],
  ["leaf", "수련 사이로", "연못 숲길, 오전 10시"],
  ["dawn", "첫 배를 기다리며", "새벽 나루, 오전 5시"],
  ["mist", "건너편이 보이지 않는 아침", "안개 호수, 오전 6시"],
];
/** 바 아래로 지나가는 모습이 처음부터 보이게 조금 내려 둔다. */
const start = (list: HTMLElement | null) => list?.scrollTo(0, 110);

export default function Preview() {
  return (
    <div ref={start} tabIndex={0} style={{ width: "min(100%, 380px)", height: 520, borderRadius: 40, overflowY: "auto", isolation: "isolate", background: "var(--mulbit-color-bg-layer-default)" }}>
      <header style={{ position: "sticky", top: 0, zIndex: 1, padding: "20px 24px 4px" }}>
        <ScrollEdge />
        <Text as="h3" textStyle="t8" weight="bold" style={{ margin: "0 0 12px" }}>
          물가 사진
        </Text>
        <ChipGroup variant="glass" defaultValue="all" aria-label="물가 고르기">
          <ChipGroupItem value="all">모두</ChipGroupItem>
          <ChipGroupItem value="sea">바다</ChipGroupItem>
          <ChipGroupItem value="lake">호수</ChipGroupItem>
        </ChipGroup>
      </header>
      <div style={{ display: "grid", gap: 20, padding: "16px 24px 32px" }}>
        {photos.map(([picture, title, place]) => (
          <figure key={title} style={{ display: "grid", margin: 0 }}>
            <img src={`./bg/${picture}.webp`} alt="" style={{ width: "100%", height: 200, borderRadius: 20, objectFit: "cover" }} />
            <Text weight="semibold" style={{ marginTop: 10 }}>
              {title}
            </Text>
            <Text textStyle="t4" tone="neutralMuted">
              {place}
            </Text>
          </figure>
        ))}
      </div>
    </div>
  );
}
