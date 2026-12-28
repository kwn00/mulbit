import { ActionButton, Menu, Switch, ThemeScope } from "@mulbit/react";

const page = {
  flex: "1 1 220px",
  display: "grid",
  gap: 16,
  padding: 24,
  borderRadius: 28,
  color: "var(--mulbit-color-fg-neutral)",
  background: "var(--mulbit-color-bg-layer-default)",
} as const;

function Tank({ theme, title }: { theme: "light" | "dark"; title: string }) {
  return (
    <ThemeScope theme={theme} render={<section />} style={page}>
      <strong>{title}</strong>
      <Switch defaultChecked labelPosition="start" label="수조 조명" />
      <Menu.Root>
        <Menu.Trigger render={<ActionButton variant="neutralWeak">관람 시간 고르기</ActionButton>} />
        <Menu.Content>
          <Menu.Item>오전 11시</Menu.Item>
          <Menu.Item>오후 3시</Menu.Item>
          <Menu.Item>오후 7시</Menu.Item>
        </Menu.Content>
      </Menu.Root>
    </ThemeScope>
  );
}

export default function Nested() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16, width: "min(100%, 560px)" }}>
      <Tank theme="light" title="낮의 수족관" />
      <Tank theme="dark" title="밤의 수족관" />
    </div>
  );
}
