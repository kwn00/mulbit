import { BottomNavigation } from "@mulbit/react";

const icon = (d: string, fill = "none") => (
  <svg viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const CALENDAR = "M4.500 6h15v14h-15zM4.500 10.500h15M8.500 3.500V7M15.500 3.500V7";
const BOOKMARK = "M6.500 4h11v16L12 16l-5.500 4z";
const CHAT = "M4 5h16v11.500h-8.500L7 20.500v-4H4z";

export default function ActiveIcon() {
  return (
    <BottomNavigation.Root aria-label="모임 앱" defaultValue="saved" position="static">
      <BottomNavigation.Item value="plan" icon={icon(CALENDAR)}>
        일정
      </BottomNavigation.Item>
      <BottomNavigation.Item value="saved" icon={icon(BOOKMARK)} activeIcon={icon(BOOKMARK, "currentColor")}>
        저장
      </BottomNavigation.Item>
      <BottomNavigation.Item value="chat" icon={icon(CHAT)} activeIcon={icon(CHAT, "currentColor")}>
        대화
      </BottomNavigation.Item>
    </BottomNavigation.Root>
  );
}
