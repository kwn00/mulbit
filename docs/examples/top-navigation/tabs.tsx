import { useState } from "react";
import { List, ListItem, TopNavigation } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const places = {
  near: { label: "가까운 물가", rows: ["안개 호수", "연못 숲길", "겨울 강변", "새벽 나루", "버드나무 둑"] },
  stay: { label: "숙소", rows: ["호숫가 오두막", "바다가 보이는 방", "강 건너 민박", "숲속 별채", "등대지기의 집"] },
  walk: { label: "산책길", rows: ["물소리 계곡", "갈대밭 한 바퀴", "방파제 끝까지", "노을 지는 만", "섬 둘레길"] },
  saved: { label: "담은 곳", rows: ["얕은 바다", "안개 호수", "등대지기의 집", "갈대밭 한 바퀴", "새벽 나루"] },
};
type Place = keyof typeof places;

export default function Tabs() {
  const [place, setPlace] = useState<Place>("near");

  return (
    <div style={{ width: "min(100%, 680px)", height: 300, borderRadius: 32, overflow: "hidden", isolation: "isolate", background: "var(--mulbit-color-bg-layer-default)" }}>
      <div style={{ height: "100%", overflowY: "auto" }}>
        <TopNavigation.Root
          trailing={<TopNavigation.IconButton aria-label="검색" icon={icon("M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM20 20l-4.800-4.800")} />}
        >
          <TopNavigation.Tabs aria-label="물가 여행" value={place} onValueChange={(next) => setPlace(next as Place)}>
            {Object.entries(places).map(([value, { label }]) => (
              <TopNavigation.Tab key={value} value={value}>
                {label}
              </TopNavigation.Tab>
            ))}
          </TopNavigation.Tabs>
        </TopNavigation.Root>
        <List aria-label={places[place].label}>
          {places[place].rows.map((row) => (
            <ListItem key={row} title={row} />
          ))}
        </List>
      </div>
    </div>
  );
}
