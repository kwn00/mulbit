import { type CSSProperties, useState } from "react";
import { ActionButton } from "../../../src/components/action-button/index.ts";
import { BottomNavigation } from "../../../src/components/bottom-navigation/index.ts";
import { Menu } from "../../../src/components/menu/index.ts";
import { NotificationBadge } from "../../../src/components/notification-badge/index.ts";
import { SearchIcon } from "../../../src/icons.tsx";

/**
 * A page that scrolls under the bar, as on a phone: `&items=4&trailing=search|button|menu|none&accessory=none&tone=neutral&mode=scale`.
 */
// As an image: axe takes a plain colour behind the bar for what its words stand on.
const PAGE = "linear-gradient(var(--mulbit-color-bg-layer-default), var(--mulbit-color-bg-layer-default))";
const query = new URLSearchParams(location.search);

const Fill = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const HOME = "M3.500 10.400L12 3.200l8.500 7.200V21h-6v-6h-5v6h-6z";
const NEW = "M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z";
const CHAT = "M4 5h16v11.500h-8.500L7 20.500v-4H4z";
const LIBRARY = "M5 9h14v12H5zM7 5.800h10M9 2.800h6";
const USER = "M12 11.500a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400zM4.800 20c.5-3.400 3.300-5 7.200-5s6.700 1.600 7.200 5z";
const PLAY = "M7 4.500v15l12.500-7.500z";
const NEXT = "M3 5.500v13l9-6.500zM12.500 5.500v13l9-6.500z";
const pages = [
  { value: "home", label: "홈", d: HOME },
  { value: "new", label: "새 음악", d: NEW },
  { value: "chat", label: "대화", d: CHAT, badge: query.has("badge") ? <NotificationBadge count={3} /> : undefined },
  { value: "library", label: "보관함", d: LIBRARY },
  { value: "me", label: "나", d: USER },
];

function Playing({ minimized }: { minimized: boolean }) {
  const truncate: CSSProperties = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };
  return (
    <>
      <span style={{ width: 30, height: 30, borderRadius: 6, background: "url(/dusk.webp) center/cover" }} />
      <div style={{ flex: "1 1 0", minWidth: 0 }}>
        <div style={{ ...truncate, fontWeight: 600 }}>여름밤의 물빛</div>
        <div style={{ ...truncate, fontSize: 12, lineHeight: "16px" }}>파도와 나, 그리고 바다</div>
      </div>
      <ActionButton variant="ghost" size="medium" icon={<Fill d={PLAY} />} aria-label="재생" />
      {!minimized && <ActionButton variant="ghost" size="medium" icon={<Fill d={NEXT} />} aria-label="다음 곡" />}
    </>
  );
}

export default function Scene() {
  const [value, setValue] = useState(query.get("value") ?? "library");
  const [words, setWords] = useState("");
  const trailing = query.get("trailing") ?? "search";
  return (
    <main style={{ padding: "20px 20px 140px", display: "grid", gap: 20, background: PAGE }} dir={query.get("dir") ?? undefined}>
      <h1 style={{ margin: 0, fontSize: 28 }}>최근에 담은 음악</h1>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {Array.from({ length: 24 }, (_, i) => (
          <div key={i}>
            <div style={{ aspectRatio: "1", borderRadius: 8, background: `url(/${["dawn", "reef", "leaf", "dusk", "mist", "reef-night"][(i * 5) % 6]}.webp) ${(i * 37) % 100}% ${(i * 61) % 100}%/260%` }} />
            <div style={{ fontWeight: 600, marginTop: 6 }}>잔물결 {i + 1}</div>
            <div style={{ fontSize: 13, opacity: 0.6 }}>물가의 사람들</div>
          </div>
        ))}
      </div>
      <BottomNavigation.Root
        aria-label="주요 화면"
        value={value}
        onValueChange={setValue}
        minimizeOnScroll
        minimizeMode={(query.get("mode") as "scale" | null) ?? "collapse"}
        tone={(query.get("tone") as "brand" | null) ?? "brand"}
        accessory={query.get("accessory") === "none" ? undefined : Playing}
        trailing={
          trailing === "search" ? (
            <BottomNavigation.Search placeholder="노래, 가수, 가사" value={words} onValueChange={setWords} />
          ) : trailing === "button" ? (
            <BottomNavigation.IconButton icon={<SearchIcon />} aria-label="검색" />
          ) : trailing === "menu" ? (
            <Menu.Root>
              <Menu.Trigger render={<BottomNavigation.IconButton icon={<Fill d={NEW} />} aria-label="더 보기" />} />
              <Menu.Content>
                <Menu.Item>재생 목록에 담기</Menu.Item>
              </Menu.Content>
            </Menu.Root>
          ) : undefined
        }
      >
        {pages.slice(0, Number(query.get("items") ?? 4)).map(({ value, label, d, badge }) => (
          <BottomNavigation.Item key={value} value={value} icon={<Fill d={d} />} badge={badge}>
            {label}
          </BottomNavigation.Item>
        ))}
      </BottomNavigation.Root>
    </main>
  );
}
