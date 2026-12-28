import { Badge, List, ListItem } from "@mulbit/react";

export default function DoStatusWords() {
  return (
    <List variant="inset" style={{ width: "min(100%, 280px)" }}>
      <ListItem title="1번 카약" suffix={<Badge tone="positive">빌릴 수 있음</Badge>} />
      <ListItem title="2번 카약" suffix={<Badge tone="critical">수리 중</Badge>} />
    </List>
  );
}
