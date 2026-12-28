import { BottomNavigation } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function DoActionApart() {
  return (
    <BottomNavigation.Root
      aria-label="떼어 놓은 글쓰기"
      defaultValue="home"
      position="static"
      style={{ width: "min(100%, 300px)" }}
      trailing={<BottomNavigation.IconButton aria-label="글쓰기" icon={icon("M5 19l1-4L16.500 4.500l3 3L9 18zM14 7l3 3")} />}
    >
      <BottomNavigation.Item value="home" icon={icon("M4 10.800l8-6.800 8 6.800V20H4z")}>
        홈
      </BottomNavigation.Item>
      <BottomNavigation.Item value="chat" icon={icon("M4 5h16v11.500h-8.500L7 20.500v-4H4z")}>
        대화
      </BottomNavigation.Item>
      <BottomNavigation.Item value="me" icon={icon("M12 11.500a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400zM4.800 20c.5-3.400 3.300-5 7.200-5s6.700 1.600 7.200 5z")}>
        나
      </BottomNavigation.Item>
    </BottomNavigation.Root>
  );
}
