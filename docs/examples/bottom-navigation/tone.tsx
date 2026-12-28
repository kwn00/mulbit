import { BottomNavigation, VStack } from "@mulbit/react";

const icon = (d: string, fill = "none") => (
  <svg viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const items = [
  { value: "home", label: "홈", d: "M4 10.800l8-6.800 8 6.800V20H4z" },
  { value: "saved", label: "저장", d: "M6.500 4h11v16L12 16l-5.500 4z" },
  { value: "me", label: "나", d: "M12 11.500a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400zM4.800 20c.5-3.400 3.300-5 7.200-5s6.700 1.600 7.200 5z" },
];

export default function Tone() {
  return (
    <VStack gap="x6">
      {(["brand", "neutral"] as const).map((tone) => (
        <BottomNavigation.Root key={tone} tone={tone} aria-label={`${tone} 예시`} defaultValue="home" position="static">
          {items.map(({ value, label, d }) => (
            <BottomNavigation.Item key={value} value={value} icon={icon(d)} activeIcon={icon(d, "currentColor")}>
              {label}
            </BottomNavigation.Item>
          ))}
        </BottomNavigation.Root>
      ))}
    </VStack>
  );
}
