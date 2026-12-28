import { type CSSProperties, useState } from "react";
import { Avatar } from "../../../src/components/avatar/index.ts";
import { NotificationBadge } from "../../../src/components/notification-badge/index.ts";
import { Sidebar } from "../../../src/components/sidebar/index.ts";
import { TopNavigation } from "../../../src/components/top-navigation/index.ts";
import { SearchIcon, SidebarIcon } from "../../../src/icons.tsx";

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const main = [
  { value: "home", label: "홈", d: "M4 10.800l8-6.800 8 6.800V20H4z" },
  { value: "new", label: "새로운 소식", d: "M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z" },
  { value: "live", label: "라디오", d: "M12 12h.01M8.500 8.500a5 5 0 0 0 0 7M15.500 8.500a5 5 0 0 1 0 7M5.700 5.700a9 9 0 0 0 0 12.600M18.300 5.700a9 9 0 0 1 0 12.600" },
];
const library = [
  { value: "recent", label: "최근에 담은 곡", d: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5.500H8" },
  { value: "artists", label: "음악가", d: "M14 4.500a3.500 3.500 0 1 1 5 5l-3 1-3-3zM13 7.500l-8.500 11 11-8.500" },
  { value: "albums", label: "앨범", d: "M6 9h12v11H6zM7.500 6.500h9M9 4h6" },
  { value: "songs", label: "노래", d: "M10 17V5l8-1.500V15M10 17a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM18 15a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z" },
  { value: "saved", label: "내려받은 곡", d: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.500V16M8.500 12.500L12 16l3.500-3.500" },
];
const pictures = ["reef", "dusk", "leaf", "dawn", "mist", "reef-night", "leaf", "reef"];
const query = new URLSearchParams(location.search);
const side = query.get("side") === "end" ? "end" : "start";
const own = query.has("own");
const margin = side === "start" ? "marginInlineStart" : "marginInlineEnd";
const clear = side === "start" ? "paddingInlineStart" : "paddingInlineEnd";

function Shelf({ title, tall, from }: { title: string; tall: boolean; from: number }) {
  return (
    <section>
      <h2 style={{ margin: "0 0 12px", paddingInline: 24, fontSize: 20 }}>{title}</h2>
      {/* It goes on under the sidebar, and begins beside it. What scrolls by itself ends there. */}
      <div
        className="shelf"
        tabIndex={0}
        style={{ display: "flex", gap: 16, overflowX: "auto", scrollbarWidth: "none", paddingBlockEnd: 24, paddingInline: 24, ...(own ? {} : { [margin]: "calc(var(--mulbit-sidebar-space) * -1)", [clear]: "calc(var(--mulbit-sidebar-space) + 24px)" }) } as CSSProperties}
      >
        {pictures.map((_, at) => (
          <div key={at} style={{ flex: "none", width: tall ? 250 : 180, height: tall ? 330 : 180, borderRadius: 14, background: `url(/${pictures[(at + from) % pictures.length]}.webp) center/cover` }} />
        ))}
      </div>
    </section>
  );
}

/** Only the icons, for a page that has no room for more. What is new is a badge on the corner of them. */
const Rail = () => (
  <Sidebar.Content aria-label="음악">
    <Sidebar.Body>
      <Sidebar.Group>
        {main.map(({ value, label, d }, i) => (
          <Sidebar.Item key={value} value={value} icon={<Icon d={d} />} aria-label={i ? `${label}, 새 소식` : label} suffix={i ? <NotificationBadge count={[3, 120][i - 1]} /> : undefined} />
        ))}
      </Sidebar.Group>
    </Sidebar.Body>
  </Sidebar.Content>
);

/** `&variant=docked`, `&side=end`, `&hero=1`, `&closed=1`, `&rail=1`, `&in=page` (in the window and not in a frame), `&own=1` (what is beside it scrolls by itself), `&second=1` (another one around it, at the other side, or `closed`) and `&scroll=200` (the shelves). */
export default function Scene() {
  const [page, setPage] = useState("home");
  const inPage = query.get("in") === "page";
  const hero = query.has("hero");
  const app = (
    <Sidebar.Root
      side={side}
      variant={query.get("variant") === "docked" ? "docked" : "floating"}
      position={inPage ? "fixed" : "absolute"}
      defaultOpen={!query.has("closed")}
      value={page}
      onValueChange={(next) => setPage(next)}
      style={{ height: inPage ? undefined : "100%", ...(query.has("rail") ? { "--mulbit-sidebar-width": "64px" } : {}) } as CSSProperties}
    >
      {query.has("rail") ? <Rail /> : <Sidebar.Content aria-label="음악">
        <Sidebar.Header title="물결 음악">
          <Sidebar.Trigger />
        </Sidebar.Header>
        <Sidebar.Body>
          <Sidebar.Group>
            {main.map(({ value, label, d }) => (
              <Sidebar.Item key={value} value={value} icon={<Icon d={d} />} suffix={value === "new" ? 12 : undefined}>
                {label}
              </Sidebar.Item>
            ))}
          </Sidebar.Group>
          <Sidebar.Group label="보관함" collapsible>
            {library.map(({ value, label, d }) => (
              <Sidebar.Item key={value} value={value} icon={<Icon d={d} />}>
                {label}
              </Sidebar.Item>
            ))}
          </Sidebar.Group>
        </Sidebar.Body>
        <Sidebar.Footer>
          <Sidebar.Item value="me" icon={<Avatar alt="" fallback="하" size="xsmall" />}>
            김하늘
          </Sidebar.Item>
        </Sidebar.Footer>
      </Sidebar.Content>}
      <main
        style={{ [own ? margin : clear]: "var(--mulbit-sidebar-space)", height: own ? "100vh" : inPage ? undefined : "100%", overflow: own ? "auto" : inPage ? undefined : "hidden auto", boxSizing: "border-box" } as CSSProperties}
      >
        <TopNavigation.Root
          title={hero ? undefined : "홈"}
          align="start"
          leading={<Sidebar.Trigger hideWhenOpen render={<TopNavigation.IconButton icon={<SidebarIcon />} />} />}
          trailing={<TopNavigation.IconButton icon={<SearchIcon />} aria-label="검색" />}
        />
        {hero && (
          <Sidebar.Bleed style={{ marginBlock: "-60px 24px" }}>
            <img src={`/${query.get("hero") === "1" ? "leaf" : query.get("hero")}.webp`} alt="" style={{ display: "block", width: "100%", height: 340, objectFit: "cover" }} />
          </Sidebar.Bleed>
        )}
        <Shelf title="오늘의 추천" tall={!hero} from={0} />
        <Shelf title="최근에 들은 곡" tall={false} from={2} />
        <Shelf title="새로 나온 앨범" tall={false} from={4} />
      </main>
    </Sidebar.Root>
  );
  const paper = { background: "var(--mulbit-color-bg-layer-default)", minHeight: "100vh" };
  const info = side === "start" ? "end" : "start";
  if (query.has("second")) {
    return (
      <Sidebar.Root side={info} defaultOpen={query.get("second") !== "closed"} style={{ ...paper, "--mulbit-sidebar-width": "200px" } as CSSProperties}>
        <Sidebar.Content aria-label="노래 정보">
          <Sidebar.Header title="노래 정보" />
        </Sidebar.Content>
        <div style={{ [info === "end" ? "paddingInlineEnd" : "paddingInlineStart"]: "var(--mulbit-sidebar-space)" }}>{app}</div>
      </Sidebar.Root>
    );
  }
  if (inPage) return <div style={paper}>{app}</div>;
  return (
    <div style={{ height: "100vh", boxSizing: "border-box", padding: 24 }}>
      <div
        style={{ "--mulbit-window-radius": "26px", position: "relative", height: "100%", borderRadius: 26, overflow: "clip", background: "var(--mulbit-color-bg-layer-default)", boxShadow: "0 20px 60px #0004, 0 0 0 1px #0002" } as CSSProperties}
      >
        {app}
      </div>
    </div>
  );
}
