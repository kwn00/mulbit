import { BottomNavigation } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const items = [
  ["홈 화면", "M4 10.800l8-6.800 8 6.800V20H4z"],
  ["주변 지도", "M12 21s7-6.200 7-11.300A7 7 0 0 0 5 9.700C5 14.800 12 21 12 21z"],
  ["저장한 장소", "M6.500 4h11v16L12 16l-5.500 4z"],
  ["받은 메시지", "M4 5h16v11.500h-8.500L7 20.500v-4H4z"],
  ["새 소식", "M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 21h4"],
  ["내 정보와 설정", "M12 11.500a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400zM4.800 20c.5-3.400 3.300-5 7.200-5s6.700 1.600 7.200 5z"],
];

export default function DontMany() {
  return (
    <BottomNavigation.Root aria-label="갈래 여섯" defaultValue="홈 화면" position="static" style={{ width: "min(100%, 300px)" }}>
      {items.map(([label, d]) => (
        <BottomNavigation.Item key={label} value={label!} icon={icon(d!)}>
          {label}
        </BottomNavigation.Item>
      ))}
    </BottomNavigation.Root>
  );
}
