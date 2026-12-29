import { useRef } from "react";
import { BottomNavigation, Card, CardBody, CardMedia, NotificationBadge, Text } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const walks = [
  ["mist", "갈대밭 한 바퀴", "어제 저녁, 걸어서 40분"],
  ["reef", "물소리가 큰 계곡", "그제 아침, 걸어서 1시간 10분"],
  ["dusk", "방파제 끝까지", "지난 토요일, 걸어서 25분"],
  ["leaf", "연못을 낀 숲길", "지난 금요일, 걸어서 35분"],
  ["dawn", "첫 배가 뜨는 나루", "지난주, 걸어서 15분"],
];

export default function Scale() {
  const page = useRef<HTMLDivElement>(null);

  return (
    // 이 상자가 화면을 대신합니다. `contain`이 있어 고정된 독이 그 안에 놓입니다.
    <div style={{ contain: "layout", width: "min(100%, 360px)", height: 560, borderRadius: 44, overflow: "hidden", background: "var(--mulbit-color-bg-layer-default)" }}>
      <div ref={page} tabIndex={0} style={{ display: "grid", gap: 16, height: "100%", padding: "16px 16px calc(24px + var(--mulbit-dock-space, 0px))", overflowY: "auto" }}>
        {walks.map(([picture, name, when]) => (
          <Card key={name}>
            <CardMedia ratio={1.5}>
              <img src={`./bg/${picture}.webp`} alt="" />
            </CardMedia>
            <CardBody>
              <Text weight="semibold">{name}</Text>
              <br />
              <Text textStyle="t4" tone="neutralMuted">
                {when}
              </Text>
            </CardBody>
          </Card>
        ))}
      </div>

      <BottomNavigation.Root aria-label="산책 기록" defaultValue="home" tone="neutral" minimizeOnScroll minimizeMode="scale" scroller={page}>
        <BottomNavigation.Item value="home" icon={icon("M4 10.500L12 4l8 6.500V20h-5.500v-5h-5v5H4z")}>
          홈
        </BottomNavigation.Item>
        <BottomNavigation.Item value="map" icon={icon("M12 21s7-6.200 7-11.300A7 7 0 0 0 5 9.700C5 14.800 12 21 12 21z")}>
          지도
        </BottomNavigation.Item>
        <BottomNavigation.Item value="chat" icon={icon("M4 5h16v11.500h-8.500L7 20.500v-4H4z")} badge={<NotificationBadge count={2} label="새 대화 2개" />}>
          대화
        </BottomNavigation.Item>
        <BottomNavigation.Item value="me" icon={icon("M12 11.500a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400zM4.800 20c.5-3.400 3.300-5 7.200-5s6.700 1.600 7.200 5z")}>
          나
        </BottomNavigation.Item>
      </BottomNavigation.Root>
    </div>
  );
}
