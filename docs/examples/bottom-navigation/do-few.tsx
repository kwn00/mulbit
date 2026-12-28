import { BottomNavigation } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function DoFew() {
  return (
    <BottomNavigation.Root aria-label="갈래 넷" defaultValue="home" position="static" style={{ width: "min(100%, 300px)" }}>
      <BottomNavigation.Item value="home" icon={icon("M4 10.800l8-6.800 8 6.800V20H4z")}>
        홈
      </BottomNavigation.Item>
      <BottomNavigation.Item value="map" icon={icon("M12 21s7-6.200 7-11.300A7 7 0 0 0 5 9.700C5 14.800 12 21 12 21z")}>
        지도
      </BottomNavigation.Item>
      <BottomNavigation.Item value="saved" icon={icon("M6.500 4h11v16L12 16l-5.500 4z")}>
        저장
      </BottomNavigation.Item>
      <BottomNavigation.Item value="me" icon={icon("M12 11.500a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400zM4.800 20c.5-3.400 3.300-5 7.200-5s6.700 1.600 7.200 5z")}>
        나
      </BottomNavigation.Item>
    </BottomNavigation.Root>
  );
}
