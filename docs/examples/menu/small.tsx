import { ButtonGroup, ButtonGroupItem, Menu } from "@mulbit/react";

export default function Small() {
  return (
    <ButtonGroup size="small" aria-label="문서 도구">
      <Menu.Root>
        <Menu.Trigger render={<ButtonGroupItem>파일</ButtonGroupItem>} />
        <Menu.Content size="small" sideOffset={8}>
          <Menu.Item suffix="⌘N">새 문서</Menu.Item>
          <Menu.Item suffix="⌘O">열기</Menu.Item>
          <Menu.Separator />
          <Menu.Item suffix="⌘P">인쇄</Menu.Item>
        </Menu.Content>
      </Menu.Root>
      <Menu.Root>
        <Menu.Trigger render={<ButtonGroupItem>편집</ButtonGroupItem>} />
        <Menu.Content size="small" sideOffset={8}>
          <Menu.Item suffix="⌘Z">되돌리기</Menu.Item>
          <Menu.Item suffix="⇧⌘Z" disabled>
            다시 하기
          </Menu.Item>
          <Menu.Separator />
          <Menu.Item suffix="⌘F">찾기</Menu.Item>
        </Menu.Content>
      </Menu.Root>
      <Menu.Root>
        <Menu.Trigger render={<ButtonGroupItem>보기</ButtonGroupItem>} />
        <Menu.Content size="small" sideOffset={8}>
          <Menu.CheckboxItem defaultChecked>눈금자</Menu.CheckboxItem>
          <Menu.CheckboxItem>맞춤법 표시</Menu.CheckboxItem>
        </Menu.Content>
      </Menu.Root>
    </ButtonGroup>
  );
}
