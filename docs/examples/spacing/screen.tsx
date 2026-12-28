import { BottomNavigation, Card, CardHeader, VStack } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Screen() {
  return (
    <div
      style={{
        position: "relative",
        width: "min(100%, 340px)",
        height: 460,
        overflow: "hidden",
        borderRadius: 36,
        background: "var(--mulbit-color-bg-layer-basement)",
      }}
    >
      <VStack style={{ gap: "var(--mulbit-dimension-spacing-y-component-default)", padding: "24px var(--mulbit-dimension-spacing-x-global-gutter)" }}>
        {["아침 수영", "점심 산책", "저녁 요가", "밤 명상"].map((title) => (
          <Card key={title}>
            <CardHeader title={title} description="30분" />
          </Card>
        ))}
      </VStack>
      <div style={{ position: "absolute", inset: "auto var(--mulbit-dimension-dock-gap) var(--mulbit-dimension-dock-gap)" }}>
        <BottomNavigation.Root defaultValue="today" position="static" aria-label="예시 앱">
          <BottomNavigation.Item value="today" icon={icon("M4 11l8-7 8 7v8.500a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z")}>
            오늘
          </BottomNavigation.Item>
          <BottomNavigation.Item value="history" icon={icon("M5 20v-7M12 20V5M19 20v-11")}>
            기록
          </BottomNavigation.Item>
          <BottomNavigation.Item value="me" icon={icon("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500c.6-3.600 3.700-5.500 7.500-5.500s6.900 1.900 7.500 5.500")}>
            나
          </BottomNavigation.Item>
        </BottomNavigation.Root>
      </div>
    </div>
  );
}
