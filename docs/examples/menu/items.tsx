import { ActionButton, GlassSurface, Menu, Text } from "mulbit";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const Pen = icon("M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3 3L8 18.500zM14.500 6l3.500 3.500");
const Copy = icon("M9 9h10v11H9zM15 5.500V4H5v11h1.500");
const Share = icon("M12 15V4M8 7.500l4-4 4 4M6 12v8h12v-8");
const Lock = icon("M6 10.500h12V20H6zM8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500");
const Trash = icon("M5 7h14M10 4h4M7 7l.8 13h8.400L17 7M10.500 11v5M13.500 11v5");

export default function Items() {
  return (
    <GlassSurface shape="pill" elevation="bar" style={{ display: "flex", alignItems: "center", width: "min(100%, 400px)", padding: "6px 6px 6px 24px" }}>
      <Text weight="semibold" maxLines={1} style={{ flex: 1 }}>
        여름 캠프 안내문
      </Text>
      <Menu.Root>
        <Menu.Trigger render={<ActionButton variant="neutralWeak">편집</ActionButton>} />
        <Menu.Content align="end" sideOffset={14}>
          <Menu.Item prefixIcon={Pen} suffix="⌘R">
            이름 바꾸기
          </Menu.Item>
          <Menu.Item prefixIcon={Copy} suffix="⌘D">
            복제
          </Menu.Item>
          <Menu.Item prefixIcon={Share} description="링크가 있으면 누구나 볼 수 있어요">
            공유 링크 만들기
          </Menu.Item>
          <Menu.Item prefixIcon={Lock} disabled>
            잠그기
          </Menu.Item>
          <Menu.Separator />
          <Menu.Item prefixIcon={Trash} tone="critical" suffix="⌫">
            삭제
          </Menu.Item>
        </Menu.Content>
      </Menu.Root>
    </GlassSurface>
  );
}
