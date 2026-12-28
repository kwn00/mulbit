import type { CSSProperties } from "react";
import { Avatar, Sidebar, Text, TopNavigation } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const shelves = [
  ["오늘의 물결", 170, ["reef", "dusk", "leaf", "dawn", "mist"]],
  ["최근에 들은 곡", 120, ["mist", "reef-night", "dawn", "leaf", "reef", "dusk"]],
] as const;
/** 사이드바 아래에서 시작해 그 옆에 첫 그림을 놓는다. 밀면 그림이 유리 뒤로 지나간다. */
const shelf: CSSProperties = {
  display: "flex",
  gap: 14,
  marginInlineStart: "calc(var(--mulbit-sidebar-space) * -1)",
  paddingInline: "calc(var(--mulbit-sidebar-space) + 20px) 20px",
  overflowX: "auto",
  scrollbarWidth: "none",
};

/** 유리 뒤로 지나가는 모습이 처음부터 보이게 조금 밀어 둔다. */
const start = (list: HTMLElement | null) => list?.scrollTo(160, 0);

export default function Preview() {
  return (
    <div style={{ width: "100%", overflowX: "auto", borderRadius: 26 }}>
      <div style={{ "--mulbit-window-radius": "26px", position: "relative", minWidth: 620, height: 520, borderRadius: 26, overflow: "clip", background: "var(--mulbit-color-bg-layer-default)" } as CSSProperties}>
        <Sidebar.Root position="absolute" defaultValue="home" style={{ height: "100%" }}>
          <Sidebar.Content aria-label="음악">
            <Sidebar.Header title="물결 음악">
              <Sidebar.Trigger />
            </Sidebar.Header>
            <Sidebar.Body>
              <Sidebar.Group>
                <Sidebar.Item value="home" icon={icon("M4 10.800l8-6.800 8 6.800V20H4z")}>
                  홈
                </Sidebar.Item>
                <Sidebar.Item value="new" icon={icon("M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z")} suffix={12}>
                  소식
                </Sidebar.Item>
              </Sidebar.Group>
              <Sidebar.Group label="보관함" collapsible>
                <Sidebar.Item value="recent" icon={icon("M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5.500H8")}>
                  최근에 담은 곡
                </Sidebar.Item>
                <Sidebar.Item value="albums" icon={icon("M6 9h12v11H6zM7.500 6.500h9M9 4h6")}>
                  앨범
                </Sidebar.Item>
              </Sidebar.Group>
            </Sidebar.Body>
            <Sidebar.Footer>
              <Sidebar.Item value="me" icon={<Avatar fallback="하" size="xsmall" />}>
                김하늘
              </Sidebar.Item>
            </Sidebar.Footer>
          </Sidebar.Content>

          <div style={{ boxSizing: "border-box", height: "100%", overflow: "hidden auto", paddingInlineStart: "var(--mulbit-sidebar-space)" }}>
            <TopNavigation.Root
              title="홈"
              headingLevel={2}
              align="start"
              leading={
                <Sidebar.Trigger
                  hideWhenOpen
                  render={<TopNavigation.IconButton icon={icon("M3.500 5h17v14h-17zM9.500 5v14")} />}
                />
              }
            />
            {shelves.map(([title, size, pictures]) => (
              <section key={title}>
                <Text as="h3" textStyle="t6" weight="bold" style={{ margin: "8px 0 12px", paddingInline: 20 }}>
                  {title}
                </Text>
                <div ref={start} style={{ ...shelf, paddingBlockEnd: 20 }} tabIndex={0} role="group" aria-label={title}>
                  {pictures.map((picture) => (
                    <img key={picture} src={`./bg/${picture}.webp`} alt="" style={{ flex: "none", width: size, height: size, borderRadius: 14, objectFit: "cover" }} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </Sidebar.Root>
      </div>
    </div>
  );
}
