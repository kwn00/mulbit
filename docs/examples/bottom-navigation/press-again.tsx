import { useRef, useState } from "react";
import { Avatar, BottomNavigation, List, ListItem, Text } from "mulbit";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const pictures = ["dawn", "reef", "leaf", "dusk", "mist"];
const letters = Array.from({ length: 12 }, (_, i) => ({ title: `${12 - i}월의 편지`, picture: pictures[i % 5] }));

export default function PressAgain() {
  const [screen, setScreen] = useState("letters");
  const page = useRef<HTMLDivElement>(null);

  return (
    <div style={{ position: "relative", width: "min(100%, 340px)", height: 420, borderRadius: 40, overflow: "hidden", background: "var(--mulbit-color-bg-layer-default)" }}>
      <div ref={page} tabIndex={0} style={{ height: "100%", padding: "8px 0 96px", overflowY: "auto" }}>
        {screen === "letters" ? (
          <List aria-label="편지">
            {letters.map(({ title, picture }) => (
              <ListItem key={title} title={title} description="물가 마을에서" prefix={<Avatar shape="squircle" src={`./bg/${picture}.webp`} />} />
            ))}
          </List>
        ) : (
          <Text as="p" align="center" tone="neutralMuted" style={{ margin: 0, paddingTop: 140 }}>
            아직 아무것도 없어요
          </Text>
        )}
      </div>

      <BottomNavigation.Root aria-label="편지 앱" value={screen} onValueChange={setScreen} position="static" style={{ position: "absolute", insetInline: 12, bottom: 12 }}>
        <BottomNavigation.Item
          value="letters"
          icon={icon("M4 6h16v12.500H4zM4.500 6.500L12 13l7.500-6.500")}
          onClick={() => page.current?.scrollTo({ top: 0, behavior: "smooth" })}
        >
          편지
        </BottomNavigation.Item>
        <BottomNavigation.Item value="drafts" icon={icon("M5 19l1-4L16.500 4.500l3 3L9 18zM14 7l3 3")}>
          쓰던 글
        </BottomNavigation.Item>
        <BottomNavigation.Item value="friends" icon={icon("M9 11.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400zM3 19c.4-3 2.700-4.500 6-4.500s5.600 1.500 6 4.500M15.500 11.300a3.200 3.200 0 0 0 0-6M17.500 14.800c2 .5 3.200 1.900 3.500 4.200")}>
          친구
        </BottomNavigation.Item>
      </BottomNavigation.Root>
    </div>
  );
}
