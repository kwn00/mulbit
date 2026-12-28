import { useState } from "react";
import { BottomNavigation, FloatingActionButton, List, ListItem } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const tides = [
  ["오늘", "오전 8:12"],
  ["내일", "오전 9:01"],
  ["수요일", "오전 9:50"],
  ["목요일", "오전 10:41"],
  ["금요일", "오전 11:36"],
  ["토요일", "오후 12:35"],
  ["일요일", "오후 1:40"],
  ["월요일", "오후 2:48"],
];

export default function Position() {
  const [screen, setScreen] = useState("tide");

  return (
    <div style={{ position: "relative", width: "min(100%, 340px)", height: 480, borderRadius: 40, overflow: "hidden", background: "var(--mulbit-color-bg-layer-basement)" }}>
      <div tabIndex={0} style={{ height: "100%", overflowY: "auto", padding: "20px 16px 164px" }}>
        <List variant="inset">
          {tides.map(([day, time]) => (
            <ListItem key={day} title={day} suffix={time} />
          ))}
        </List>
      </div>
      <FloatingActionButton
        icon={icon("M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4")}
        label="물때 알림"
        // 독의 높이 62px과 아래 여백 16px 위로 12px을 더 띄웁니다.
        style={{ position: "absolute", insetInlineEnd: 20, bottom: 90 }}
      />
      <BottomNavigation.Root value={screen} onValueChange={setScreen} aria-label="예시 앱" position="static" style={{ position: "absolute", insetInline: 16, bottom: 16 }}>
        <BottomNavigation.Item value="tide" icon={icon("M3 9.5c3-3 6-3 9 0s6 3 9 0M3 15.5c3-3 6-3 9 0s6 3 9 0")}>
          물때
        </BottomNavigation.Item>
        <BottomNavigation.Item value="map" icon={icon("M9 4L4 6.5v13L9 17l6 2.5 5-2.5V4l-5 2.5zM9 4v13M15 6.5v13")}>
          지도
        </BottomNavigation.Item>
        <BottomNavigation.Item value="me" icon={icon("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c.6-3.6 3.7-5.5 7.5-5.5s6.9 1.9 7.5 5.5")}>
          나
        </BottomNavigation.Item>
      </BottomNavigation.Root>
    </div>
  );
}
