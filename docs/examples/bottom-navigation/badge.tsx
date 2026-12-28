import { useState } from "react";
import { BottomNavigation, NotificationBadge } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function WithBadge() {
  const [screen, setScreen] = useState("home");
  const [unread, setUnread] = useState(3);

  function open(next: string) {
    setScreen(next);
    if (next === "chat") setUnread(0);
  }

  return (
    <BottomNavigation.Root aria-label="숙소 앱" value={screen} onValueChange={open} position="static" style={{ width: "min(100%, 360px)" }}>
      <BottomNavigation.Item value="home" icon={icon("M4 10.800l8-6.800 8 6.800V20H4z")}>
        홈
      </BottomNavigation.Item>
      <BottomNavigation.Item value="saved" icon={icon("M6.500 4h11v16L12 16l-5.500 4z")}>
        저장
      </BottomNavigation.Item>
      <BottomNavigation.Item value="chat" icon={icon("M4 5h16v11.500h-8.500L7 20.500v-4H4z")} badge={<NotificationBadge count={unread} label={`새 메시지 ${unread}개`} />}>
        대화
      </BottomNavigation.Item>
      <BottomNavigation.Item value="me" icon={icon("M12 11.500a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400zM4.800 20c.5-3.400 3.300-5 7.200-5s6.700 1.600 7.200 5z")}>
        나
      </BottomNavigation.Item>
    </BottomNavigation.Root>
  );
}
