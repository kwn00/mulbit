import { BottomNavigation } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Trailing() {
  return (
    <BottomNavigation.Root
      aria-label="음악 앱"
      defaultValue="today"
      position="static"
      style={{ width: "min(100%, 360px)" }}
      trailing={<BottomNavigation.IconButton aria-label="음악 찾기" icon={icon("M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM20 20l-4.800-4.800")} />}
    >
      <BottomNavigation.Item value="today" icon={icon("M12 3.500v2M12 18.500v2M3.500 12h2M18.500 12h2M6 6l1.400 1.400M16.600 16.600L18 18M6 18l1.400-1.400M16.600 7.400L18 6M12 15.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z")}>
        오늘
      </BottomNavigation.Item>
      <BottomNavigation.Item value="radio" icon={icon("M12 13.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3zM8.500 15.500a5 5 0 0 1 0-7M15.500 8.500a5 5 0 0 1 0 7M6 18a8.500 8.500 0 0 1 0-12M18 6a8.500 8.500 0 0 1 0 12")}>
        라디오
      </BottomNavigation.Item>
      <BottomNavigation.Item value="library" icon={icon("M9 17.500V5l10-1.500v12M9 17.500a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM19 15.500a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z")}>
        보관함
      </BottomNavigation.Item>
    </BottomNavigation.Root>
  );
}
