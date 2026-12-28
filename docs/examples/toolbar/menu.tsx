import { ButtonGroup, ButtonGroupItem, Menu, Toolbar, ToolbarButton, ToolbarSpacer } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const MORE = "M5 12.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1zM12 12.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1zM19 12.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z";

export default function WithMenu() {
  return (
    <Toolbar aria-label="메모" style={{ width: "100%", maxWidth: 420 }}>
      <ButtonGroup aria-label="이 메모">
        <ButtonGroupItem icon={icon("M4.500 19.500l1-4L16 5a2.120 2.120 0 0 1 3 3L8.500 18.500z")} aria-label="고치기" />
        <ButtonGroupItem icon={icon("M12 15V4M8 7.5L12 4l4 3.5M6 12H5v8h14v-8h-1")} aria-label="공유" />
      </ButtonGroup>
      <ToolbarSpacer />
      <Menu.Root>
        <Menu.Trigger render={<ToolbarButton icon={icon(MORE)} aria-label="더 보기" />} />
        <Menu.Content align="end">
          <Menu.Item>폴더 옮기기</Menu.Item>
          <Menu.Item>맨 위에 고정하기</Menu.Item>
          <Menu.Item>복사본 만들기</Menu.Item>
        </Menu.Content>
      </Menu.Root>
    </Toolbar>
  );
}
