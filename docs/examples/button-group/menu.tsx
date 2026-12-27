import { ButtonGroup, ButtonGroupItem, ButtonGroupSeparator, Menu } from "mulbit";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const More = icon("M5 12.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1zM12 12.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1zM19 12.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z");

export default function WithMenu() {
  return (
    <ButtonGroup aria-label="글">
      <ButtonGroupItem icon={icon("M12 15V4M8 7.5L12 4l4 3.5M6 12H5v8h14v-8h-1")}>공유</ButtonGroupItem>
      <ButtonGroupItem icon={icon("M7 4h10v16l-5-4-5 4z")}>보관</ButtonGroupItem>
      <ButtonGroupSeparator />
      <Menu.Root>
        <Menu.Trigger render={<ButtonGroupItem icon={More} aria-label="더 보기" />} />
        <Menu.Content align="end" sideOffset={12}>
          <Menu.Item>주소 복사</Menu.Item>
          <Menu.Item>글자 크기</Menu.Item>
          <Menu.Item>소리로 듣기</Menu.Item>
        </Menu.Content>
      </Menu.Root>
    </ButtonGroup>
  );
}
