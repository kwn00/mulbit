import { useRef, useState } from "react";
import { BottomNavigation, Card, CardHeader, CardMedia, NotificationBadge } from "@mulbit/react";

const HOME = "M4 10.800l8-6.800 8 6.800V20H4z";
const PIN = "M12 21s7-6.200 7-11.300A7 7 0 0 0 5 9.700C5 14.800 12 21 12 21z";
const BELL = "M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 21h4";
const USER = "M12 11.500a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400zM4.800 20c.5-3.400 3.300-5 7.200-5s6.700 1.600 7.200 5z";

const icon = (d: string, fill = "none") => (
  <svg viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const screens: Record<string, string[][]> = {
  home: [
    ["reef", "얕은 바다", "오늘은 물속이 5미터까지 보여요"],
    ["leaf", "연못 숲길", "수련이 피기 시작했어요"],
    ["dusk", "노을 지는 만", "해는 저녁 7시 42분에 져요"],
  ],
  map: [
    ["mist", "안개 호수", "여기서 걸어서 12분"],
    ["reef", "얕은 바다", "버스로 네 정거장"],
    ["dawn", "새벽 나루", "차로 30분"],
  ],
  news: [
    ["dawn", "새벽 나루에 사진이 올라왔어요", "10분 전"],
    ["leaf", "저장한 숲길이 다시 열렸어요", "어제"],
    ["mist", "주말에는 안개가 짙어요", "3일 전"],
  ],
  me: [
    ["dusk", "다녀온 물가 14곳", "지난달보다 세 곳 더 걸었어요"],
    ["mist", "저장한 물가 6곳", "가장 가까운 곳은 안개 호수예요"],
    ["reef", "남긴 사진 52장", "얕은 바다에서 가장 많이 찍었어요"],
  ],
};

export default function Preview() {
  const [screen, setScreen] = useState("home");
  const page = useRef<HTMLDivElement>(null);

  return (
    // 이 상자가 화면을 대신합니다. `contain`이 있어 고정된 독이 그 안에 놓입니다.
    <div style={{ contain: "layout", width: "min(100%, 360px)", height: 600, borderRadius: 44, overflow: "hidden", background: "var(--mulbit-color-bg-layer-default)" }}>
      <div key={screen} ref={page} tabIndex={0} style={{ display: "grid", gap: 16, height: "100%", padding: "16px 16px calc(24px + var(--mulbit-dock-space, 0px))", overflowY: "auto" }}>
        {screens[screen]!.map(([picture, title, description]) => (
          <Card key={title}>
            <CardMedia ratio={4 / 3}>
              <img src={`./bg/${picture}.webp`} alt="" />
            </CardMedia>
            <CardHeader title={title} description={description} />
          </Card>
        ))}
      </div>

      <BottomNavigation.Root aria-label="주요 화면" value={screen} onValueChange={setScreen} scroller={page}>
        <BottomNavigation.Item value="home" icon={icon(HOME)} activeIcon={icon(HOME, "currentColor")}>
          홈
        </BottomNavigation.Item>
        <BottomNavigation.Item value="map" icon={icon(PIN)} activeIcon={icon(PIN, "currentColor")}>
          지도
        </BottomNavigation.Item>
        <BottomNavigation.Item value="news" icon={icon(BELL)} activeIcon={icon(BELL, "currentColor")} badge={<NotificationBadge show={screen !== "news"} />}>
          소식
        </BottomNavigation.Item>
        <BottomNavigation.Item value="me" icon={icon(USER)} activeIcon={icon(USER, "currentColor")}>
          나
        </BottomNavigation.Item>
      </BottomNavigation.Root>
    </div>
  );
}
