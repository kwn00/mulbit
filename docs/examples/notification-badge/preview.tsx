import { useState } from "react";
import { BottomNavigation, NotificationBadge } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Preview() {
  const [tab, setTab] = useState("home");
  const [unread, setUnread] = useState(3);
  const [fresh, setFresh] = useState(true);

  return (
    <div style={{ width: "min(100%, 340px)" }}>
      <BottomNavigation.Root
        aria-label="예시 앱"
        position="static"
        value={tab}
        onValueChange={(next) => {
          setTab(next);
          if (next === "talk") setUnread(0);
          if (next === "news") setFresh(false);
        }}
      >
        <BottomNavigation.Item value="home" icon={icon("M4 11l8-7 8 7v8.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z")}>
          홈
        </BottomNavigation.Item>
        <BottomNavigation.Item
          value="talk"
          icon={icon("M12 4c5 0 8.5 3.2 8.5 7.3S17 18.6 12 18.6c-1 0-2-.1-2.9-.4L5 20.5v-4.1c-1-1.3-1.5-3-1.5-5.1C3.5 7.2 7 4 12 4z")}
          badge={<NotificationBadge count={unread} label={`새 메시지 ${unread}개`} />}
        >
          대화
        </BottomNavigation.Item>
        <BottomNavigation.Item
          value="news"
          icon={icon("M6 10a6 6 0 1 1 12 0c0 4 1.5 5.5 2.5 6.5h-17C4.5 15.5 6 14 6 10zM10 20a2.2 2.2 0 0 0 4 0")}
          badge={<NotificationBadge show={fresh} />}
        >
          소식
        </BottomNavigation.Item>
      </BottomNavigation.Root>
    </div>
  );
}
