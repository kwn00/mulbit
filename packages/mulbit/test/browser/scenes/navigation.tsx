import { useState } from "react";
import { BottomNavigation } from "../../../src/components/bottom-navigation/index.ts";
import { ComboboxField } from "../../../src/components/combobox/index.ts";
import { Menu } from "../../../src/components/menu/index.ts";
import { NotificationBadge } from "../../../src/components/notification-badge/index.ts";
import { Tabs } from "../../../src/components/tabs/index.ts";
import { TopNavigation } from "../../../src/components/top-navigation/index.ts";
import { MoreIcon, SearchIcon } from "../../../src/icons.tsx";

const Icon = ({ d, fill }: { d: string; fill?: boolean }) => (
  <svg viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const pages = [
  { value: "home", label: "홈", d: "M4 10.800l8-6.800 8 6.800V20H4z" },
  { value: "map", label: "지도", d: "M12 21s7-6.200 7-11.300A7 7 0 0 0 5 9.700C5 14.800 12 21 12 21z" },
  { value: "chat", label: "대화", d: "M4 5h16v11.500h-8.500L7 20.500v-4H4z", badge: <NotificationBadge count={3} /> },
  { value: "me", label: "나의 물빛", d: "M12 11.500a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400zM4.800 20c.5-3.400 3.300-5 7.200-5s6.700 1.600 7.200 5z" },
];
const hues = ["dawn", "leaf", "reef", "mist", "dusk", "reef-night", "leaf", "dawn", "reef", "mist"];

const places = Array.from({ length: 14 }, (_, i) => ({ value: `${i}`, label: `물가 ${i + 1}` }));

/** The parts of the way round an app on one page: what they look like over what scrolls beneath. With `&field=1` one looks for a place in it. */
export default function Scene() {
  const [page, setPage] = useState<string>("home");
  return (
    <div style={{ background: "var(--mulbit-color-bg-layer-default)", minHeight: "100vh", paddingBottom: 100 }}>
      <TopNavigation.Root
        title="물가 마을"
        leading={<TopNavigation.BackButton />}
        trailing={
          <Menu.Root>
            <Menu.Trigger render={<TopNavigation.IconButton icon={<MoreIcon />} aria-label="더 보기" />} />
            <Menu.Content>
              {["공유하기", "이름 바꾸기", "숨기기"].map((name) => (
                <Menu.Item key={name}>{name}</Menu.Item>
              ))}
            </Menu.Content>
          </Menu.Root>
        }
      />
      <Tabs.Root defaultValue="all">
        <Tabs.List aria-label="모아보기" fullWidth>
          <Tabs.Trigger value="all">전체</Tabs.Trigger>
          <Tabs.Trigger value="photo" badge={<NotificationBadge />}>
            사진
          </Tabs.Trigger>
          <Tabs.Trigger value="walk">산책길</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="all">
          {new URLSearchParams(location.search).has("field") && (
            <>
              <button onClick={() => document.querySelector("h2")!.scrollIntoView()}>장소 찾기로 가기</button>
              <ComboboxField label="장소" options={places} style={{ margin: "900px 16px 0" }} />
              <h2 style={{ scrollMarginTop: 72 }}>다른 곳</h2>
            </>
          )}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, padding: 16 }}>
            {hues.map((name, at) => (
              <figure key={at} style={{ margin: 0 }}>
                <div style={{ height: 180, borderRadius: 20, background: `url(/${name}.webp) center/cover` }} />
                <figcaption style={{ padding: "8px 4px", fontWeight: 600 }}>물결 {at + 1}</figcaption>
              </figure>
            ))}
          </div>
        </Tabs.Content>
        <Tabs.Content value="photo">
          <p style={{ padding: 16 }}>아직 올라온 사진이 없어요.</p>
        </Tabs.Content>
        <Tabs.Content value="walk">
          <p style={{ padding: 16 }}>가까운 산책길을 찾고 있어요.</p>
        </Tabs.Content>
      </Tabs.Root>
      <BottomNavigation.Root
        aria-label="주요 화면"
        value={page}
        onValueChange={setPage}
        trailing={<BottomNavigation.IconButton icon={<SearchIcon />} aria-label="검색" />}
      >
        {pages.map(({ value, label, d, badge }) => (
          <BottomNavigation.Item key={value} value={value} icon={<Icon d={d} />} activeIcon={<Icon d={d} fill />} badge={badge}>
            {label}
          </BottomNavigation.Item>
        ))}
      </BottomNavigation.Root>
    </div>
  );
}
