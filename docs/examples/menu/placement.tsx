import { ActionButton, GlassSurface, Menu, TextField } from "mulbit";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const Plus = icon("M12 5v14M5 12h14");
const Picture = icon("M4 5h16v14H4zM4 16l4.500-4.500 4 4 2.500-2.500 5 5M15 9.500h.01");
const Camera = icon("M4 8h3.500L9 5.500h6L16.500 8H20v11H4zM12 16.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400z");
const Paper = icon("M6 3.500h8l4 4v13H6zM14 3.500v4h4");

export default function Placement() {
  return (
    <GlassSurface shape="pill" elevation="bar" style={{ display: "flex", gap: 6, width: "min(100%, 400px)", padding: 6 }}>
      <Menu.Root>
        <Menu.Trigger render={<ActionButton variant="neutralWeak" icon={Plus} aria-label="첨부하기" />} />
        <Menu.Content side="top" sideOffset={14}>
          <Menu.Item prefixIcon={Picture}>사진 고르기</Menu.Item>
          <Menu.Item prefixIcon={Camera}>카메라로 찍기</Menu.Item>
          <Menu.Item prefixIcon={Paper}>파일 보내기</Menu.Item>
        </Menu.Content>
      </Menu.Root>
      <TextField label="메시지" hideLabel placeholder="메시지 보내기" size="medium" shape="pill" style={{ flex: 1 }} />
    </GlassSurface>
  );
}
