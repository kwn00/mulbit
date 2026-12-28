import { useState } from "react";
import { Card, SegmentedControl, SegmentedControlItem, Tabs, Text } from "@mulbit/react";

const photos = [
  ["물때 전", "aqua"],
  ["모래톱", "yellow"],
  ["소나무 숲", "green"],
  ["해 질 녘", "red"],
];

export default function VsTabs() {
  const [view, setView] = useState("album");

  return (
    <Card padding="large" style={{ width: "min(100%, 360px)", minHeight: 320 }}>
      <Tabs.Root defaultValue="photos">
        <Tabs.List aria-label="해변 정보">
          <Tabs.Trigger value="about">소개</Tabs.Trigger>
          <Tabs.Trigger value="photos">사진</Tabs.Trigger>
          <Tabs.Trigger value="reviews">후기</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="about" style={{ paddingTop: 20 }}>
          <Text>물이 얕고 모래가 고와서 아이와 걷기 좋아요.</Text>
        </Tabs.Content>
        <Tabs.Content value="photos" style={{ display: "grid", gap: 16, paddingTop: 20 }}>
          <SegmentedControl size="small" aria-label="사진 보기" value={view} onValueChange={setView} style={{ justifySelf: "end" }}>
            <SegmentedControlItem value="album">앨범</SegmentedControlItem>
            <SegmentedControlItem value="list">목록</SegmentedControlItem>
          </SegmentedControl>
          <div style={{ display: "grid", gap: 8, gridTemplateColumns: view === "album" ? "1fr 1fr" : "1fr" }}>
            {photos.map(([name, hue]) => (
              <div key={name} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ flex: view === "album" ? 1 : "0 0 56px", height: view === "album" ? 72 : 32, borderRadius: 10, background: `linear-gradient(160deg, var(--mulbit-color-palette-${hue}-300), var(--mulbit-color-palette-${hue}-600))` }} />
                {view === "list" && <Text textStyle="t4">{name}</Text>}
              </div>
            ))}
          </div>
        </Tabs.Content>
        <Tabs.Content value="reviews" style={{ paddingTop: 20 }}>
          <Text>해 질 녘에 가면 물빛이 분홍색이에요.</Text>
        </Tabs.Content>
      </Tabs.Root>
    </Card>
  );
}
