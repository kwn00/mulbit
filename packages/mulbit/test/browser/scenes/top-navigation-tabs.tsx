import { useState } from "react";
import { NotificationBadge } from "../../../src/components/notification-badge/index.ts";
import { TopNavigation } from "../../../src/components/top-navigation/index.ts";
import { SearchIcon, SidebarIcon } from "../../../src/icons.tsx";

const pages = { start: "시작하기", glass: "유리", components: "컴포넌트", news: "소식" };

function Bar({ from, width, picture, badge }: { from: string | null; width?: number; picture?: string; badge?: boolean }) {
  const [page, setPage] = useState(from);
  return (
    <div style={{ maxWidth: width, borderRadius: 24, boxShadow: "0 0 0 1px #8884", background: picture ? `url(/${picture}.webp) center/cover` : "var(--mulbit-color-bg-layer-default)", overflow: "hidden" }}>
      <TopNavigation.Root
        scrollEdge={!picture}
        leading={<TopNavigation.IconButton icon={<SidebarIcon />} aria-label="옆 메뉴" />}
        trailing={<TopNavigation.IconButton icon={<SearchIcon />} aria-label="검색" />}
      >
        <TopNavigation.Tabs aria-label={`사이트 ${from} ${width ?? ""} ${picture ?? ""}`} value={page} onValueChange={setPage}>
          {Object.entries(pages).map(([value, label]) => (
            <TopNavigation.Tab key={value} value={value} disabled={badge && value === "glass"} render={<a href={`#${value}`} />} badge={badge && value === "news" ? <NotificationBadge count={3} /> : undefined}>
              {label}
            </TopNavigation.Tab>
          ))}
        </TopNavigation.Tabs>
      </TopNavigation.Root>
      <div style={{ height: 90 }} />
    </div>
  );
}

/** Beside its buttons, over a picture, with a badge and one that cannot be chosen, without a choice, and in a page too narrow for all of them. */
export default function Scene() {
  return (
    <div style={{ padding: 16, display: "grid", gap: 16 }}>
      <Bar from="start" />
      <Bar from="components" picture="reef" badge />
      <Bar from={null} picture="dusk" />
      <Bar from="news" width={320} />
    </div>
  );
}
