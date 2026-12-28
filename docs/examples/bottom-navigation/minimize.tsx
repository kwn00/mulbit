import { useRef } from "react";
import { BottomNavigation, Card, CardBody, CardMedia, Text } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const notes = [
  ["dawn", "첫 배를 탔다. 갑판에는 나와 낚싯대를 든 할아버지 둘뿐이었다."],
  ["reef", "물이 맑아서 배 그림자가 바닥까지 내려갔다."],
  ["mist", "안개가 걷히기를 기다리다가 점심을 두 번 먹었다."],
  ["leaf", "연못가 의자에 누가 책을 두고 갔다. 다음 날에도 그대로 있었다."],
  ["dusk", "해가 지는 데 걸린 시간은 노래 세 곡."],
];

export default function Minimize() {
  const page = useRef<HTMLDivElement>(null);

  return (
    // 이 상자가 화면을 대신합니다. `contain`이 있어 고정된 독이 그 안에 놓입니다.
    <div style={{ contain: "layout", width: "min(100%, 360px)", height: 560, borderRadius: 44, overflow: "hidden", background: "var(--mulbit-color-bg-layer-default)" }}>
      <div ref={page} tabIndex={0} style={{ display: "grid", gap: 16, height: "100%", padding: "16px 16px calc(24px + var(--mulbit-dock-space, 0px))", overflowY: "auto" }}>
        {notes.map(([picture, note]) => (
          <Card key={note}>
            <CardMedia ratio={2}>
              <img src={`./bg/${picture}.webp`} alt="" />
            </CardMedia>
            <CardBody>
              <Text>{note}</Text>
            </CardBody>
          </Card>
        ))}
      </div>

      <BottomNavigation.Root
        aria-label="여행 공책"
        defaultValue="notes"
        minimizeOnScroll
        scroller={page}
        trailing={<BottomNavigation.IconButton aria-label="새 글" icon={icon("M5 19l1-4L16.500 4.500l3 3L9 18zM14 7l3 3")} />}
      >
        <BottomNavigation.Item value="notes" icon={icon("M6 4h12.500v16H6zM6 4v16M10 8.500h5M10 12h5")}>
          공책
        </BottomNavigation.Item>
        <BottomNavigation.Item value="map" icon={icon("M12 21s7-6.200 7-11.300A7 7 0 0 0 5 9.700C5 14.800 12 21 12 21z")}>
          지도
        </BottomNavigation.Item>
        <BottomNavigation.Item value="friends" icon={icon("M9 11.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400zM3 19c.4-3 2.700-4.500 6-4.500s5.600 1.500 6 4.500M15.500 11.300a3.200 3.200 0 0 0 0-6M17.500 14.800c2 .5 3.200 1.900 3.500 4.200")}>
          친구
        </BottomNavigation.Item>
      </BottomNavigation.Root>
    </div>
  );
}
