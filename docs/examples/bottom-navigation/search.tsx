import { useRef, useState } from "react";
import { Avatar, BottomNavigation, List, ListItem, Text } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const places = [
  ["mist", "안개 호수", "여기서 걸어서 12분"],
  ["reef", "얕은 바다", "버스로 네 정거장"],
  ["dawn", "새벽 나루", "차로 30분"],
  ["leaf", "연못 숲길", "여기서 걸어서 25분"],
  ["dusk", "노을 지는 만", "차로 50분"],
  ["reef", "물소리 계곡", "버스로 아홉 정거장"],
  ["mist", "겨울 강변", "차로 15분"],
  ["leaf", "갈대 습지", "버스로 두 정거장"],
];

export default function Search() {
  const page = useRef<HTMLDivElement>(null);
  const [searching, setSearching] = useState(false);
  const [word, setWord] = useState("");
  const found = places.filter(([, name]) => name!.includes(word.trim()));

  return (
    // 이 상자가 화면을 대신합니다. `contain`이 있어 고정된 독이 그 안에 놓입니다.
    <div style={{ contain: "layout", width: "min(100%, 360px)", height: 520, borderRadius: 44, overflow: "hidden", background: "var(--mulbit-color-bg-layer-default)" }}>
      <div ref={page} tabIndex={0} style={{ height: "100%", padding: "24px 4px calc(24px + var(--mulbit-dock-space, 0px))", overflowY: "auto" }}>
        <Text as="h2" textStyle="t8" weight="bold" style={{ margin: "0 16px 8px" }}>
          {searching ? "물가 찾기" : "가까운 물가"}
        </Text>
        <List aria-label="물가">
          {found.map(([picture, name, way]) => (
            <ListItem key={name} title={name} description={way} prefix={<Avatar shape="squircle" src={`./bg/${picture}.webp`} />} />
          ))}
        </List>
        {found.length === 0 && (
          <Text as="p" tone="neutralMuted" style={{ margin: "12px 16px" }}>
            그런 이름의 물가가 없어요
          </Text>
        )}
      </div>

      <BottomNavigation.Root
        aria-label="물가 앱"
        defaultValue="home"
        scroller={page}
        trailing={
          <BottomNavigation.Search
            placeholder="물가 이름"
            value={word}
            onValueChange={setWord}
            open={searching}
            onOpenChange={(open) => {
              setSearching(open);
              if (!open) setWord("");
            }}
          />
        }
      >
        <BottomNavigation.Item value="home" icon={icon("M4 10.800l8-6.800 8 6.800V20H4z")}>
          홈
        </BottomNavigation.Item>
        <BottomNavigation.Item value="map" icon={icon("M12 21s7-6.200 7-11.300A7 7 0 0 0 5 9.700C5 14.800 12 21 12 21z")}>
          지도
        </BottomNavigation.Item>
        <BottomNavigation.Item value="saved" icon={icon("M6.500 4h11v16L12 16l-5.500 4z")}>
          저장
        </BottomNavigation.Item>
      </BottomNavigation.Root>
    </div>
  );
}
