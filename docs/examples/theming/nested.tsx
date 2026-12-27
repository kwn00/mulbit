import { ActionButton, HStack, Menu, ThemeScope } from "mulbit";

function PhotoMenu({ label }: { label: string }) {
  return (
    <Menu.Root>
      <Menu.Trigger render={<ActionButton variant="glass">{label}</ActionButton>} />
      <Menu.Content>
        <Menu.Item>앨범에 담기</Menu.Item>
        <Menu.Item>배경으로 쓰기</Menu.Item>
        <Menu.Item>친구에게 보내기</Menu.Item>
      </Menu.Content>
    </Menu.Root>
  );
}

export default function Nested() {
  return (
    <HStack gap="x3">
      <ThemeScope theme="light">
        <PhotoMenu label="밝은 유리" />
      </ThemeScope>
      <ThemeScope theme="dark">
        <PhotoMenu label="어두운 유리" />
      </ThemeScope>
    </HStack>
  );
}
