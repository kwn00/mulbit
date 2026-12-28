import { BottomNavigation, NotificationBadge } from "@mulbit/react";

const items = [
  ["홈", "M4 11l8-7 8 7v8.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z", 8],
  ["대화", "M12 4c5 0 8.5 3.2 8.5 7.3S17 18.6 12 18.6c-1 0-2-.1-2.9-.4L5 20.5v-4.1c-1-1.3-1.5-3-1.5-5.1C3.5 7.2 7 4 12 4z", 24],
  ["지도", "M9 4L4 6.5v13L9 17l6 2.5 5-2.5V4l-5 2.5zM9 4v13M15 6.5v13", 128],
  ["나", "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c.6-3.6 3.7-5.5 7.5-5.5s6.9 1.9 7.5 5.5", 3],
] as const;

export default function DontEverywhere() {
  return (
    <BottomNavigation.Root defaultValue="홈" position="static" aria-label="지나친 예시" style={{ width: 280 }}>
      {items.map(([name, d, count]) => (
        <BottomNavigation.Item
          key={name}
          value={name}
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d={d} />
            </svg>
          }
          badge={<NotificationBadge count={count} label={`새 소식 ${count}개`} />}
        >
          {name}
        </BottomNavigation.Item>
      ))}
    </BottomNavigation.Root>
  );
}
