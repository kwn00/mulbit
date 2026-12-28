import { List, ListItem, TopNavigation, type TopNavigationRootProps } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

function Screen({ rows, ...bar }: TopNavigationRootProps & { rows: string[] }) {
  return (
    <div style={{ height: 280, borderRadius: 32, overflow: "hidden", isolation: "isolate", background: "var(--mulbit-color-bg-layer-default)" }}>
      <div style={{ height: "100%", overflowY: "auto" }}>
        <TopNavigation.Root headingLevel={2} {...bar} />
        <List aria-label={`${bar.title} 목록`}>
          {rows.map((row) => (
            <ListItem key={row} title={row} />
          ))}
        </List>
      </div>
    </div>
  );
}

export default function Align() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 20, width: "100%", maxWidth: 680 }}>
      <Screen
        align="start"
        title="서랍"
        trailing={
          <>
            <TopNavigation.IconButton aria-label="검색" icon={icon("M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM20 20l-4.800-4.800")} />
            <TopNavigation.IconButton aria-label="새 공책" icon={icon("M12 5v14M5 12h14")} />
          </>
        }
        rows={["여행 공책", "읽은 책", "물 주는 날", "레시피", "모은 문장"]}
      />
      <Screen align="center" title="여행 공책" leading={<TopNavigation.BackButton />} rows={["겨울 바다 이틀", "안개 호수의 아침", "숲길에서 만난 비", "섬으로 가는 배", "강을 따라 걷기"]} />
    </div>
  );
}
