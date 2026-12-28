import { ActionButton, Menu } from "@mulbit/react";

export default function Links() {
  return (
    <Menu.Root>
      <Menu.Trigger render={<ActionButton variant="glass">도움말</ActionButton>} />
      <Menu.Content align="center">
        <Menu.LinkItem href="#introduction">처음 시작하기</Menu.LinkItem>
        <Menu.LinkItem href="#installation">설치 방법</Menu.LinkItem>
        <Menu.LinkItem href="#changelog" suffix="0.2.0">
          바뀐 점
        </Menu.LinkItem>
      </Menu.Content>
    </Menu.Root>
  );
}
