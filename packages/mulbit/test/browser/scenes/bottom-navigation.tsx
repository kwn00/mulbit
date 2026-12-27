import { useState } from "react";
import { BottomNavigation, type BottomNavigationRootProps } from "../../../src/components/bottom-navigation/index.ts";
import { NotificationBadge } from "../../../src/components/notification-badge/index.ts";
import { SearchIcon } from "../../../src/icons.tsx";

const Line = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const Fill = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const HOME = "M4 10.800l8-6.800 8 6.800V20H4z";
const MAP = "M12 21s7-6.200 7-11.300A7 7 0 0 0 5 9.700C5 14.800 12 21 12 21z";
const CHAT = "M4 5h16v11.500h-8.500L7 20.500v-4H4z";
const BELL = "M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500h4";
const USER = "M12 11.500a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400zM4.800 20c.5-3.400 3.300-5 7.200-5s6.700 1.600 7.200 5z";

const pages = [
  { value: "home", label: "홈", d: HOME },
  { value: "map", label: "지도", d: MAP },
  { value: "chat", label: "대화", d: CHAT, badge: <NotificationBadge count={12} /> },
  { value: "news", label: "새 소식", d: BELL, badge: <NotificationBadge /> },
  { value: "me", label: "나의 물빛", d: USER },
];

function Dock({ count = 5, ...props }: BottomNavigationRootProps & { count?: number }) {
  return (
    <BottomNavigation.Root aria-label="주요 화면" defaultValue="home" {...props}>
      {pages.slice(0, count).map(({ value, label, d, badge }) => (
        <BottomNavigation.Item key={value} value={value} icon={<Line d={d} />} activeIcon={<Fill d={d} />} badge={badge}>
          {label}
        </BottomNavigation.Item>
      ))}
    </BottomNavigation.Root>
  );
}
const Search = () => <BottomNavigation.IconButton icon={<SearchIcon />} aria-label="검색" />;

export default function Scene() {
  const [value, setValue] = useState<string>("chat");
  const only = new URLSearchParams(location.search).has("only");
  return (
    <div style={{ minHeight: "100vh", display: "grid", alignContent: "start", gap: 24, padding: "24px 12px" }}>
      {!only && (
        <>
          <Dock position="static" count={3} defaultValue="map" />
          <Dock position="static" count={4} defaultValue="chat" tone="brand" trailing={<Search />} />
          <Dock position="static" count={3} defaultValue="home" trailing={<Search />} />
          <Dock position="static" count={5} defaultValue="me" tone="brand" />
        </>
      )}
      <Dock value={value} onValueChange={setValue} trailing={only ? undefined : <Search />} count={only ? 5 : 4} />
    </div>
  );
}
