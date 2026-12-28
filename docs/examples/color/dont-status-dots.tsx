import { List, ListItem } from "@mulbit/react";

const Dot = ({ tone }: { tone: string }) => (
  <span style={{ width: 10, height: 10, borderRadius: "50%", background: `var(--mulbit-color-bg-${tone}-solid)` }} />
);

export default function DontStatusDots() {
  return (
    <List variant="inset" style={{ width: "min(100%, 280px)" }}>
      <ListItem title="1번 카약" suffix={<Dot tone="positive" />} />
      <ListItem title="2번 카약" suffix={<Dot tone="critical" />} />
    </List>
  );
}
