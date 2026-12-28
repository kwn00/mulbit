import { Badge, List, ListItem } from "@mulbit/react";

export default function DoOne() {
  return (
    <List variant="inset" style={{ width: 280 }}>
      <ListItem title="새벽 바다 수영" description="초보 환영, 장비 대여" suffix={<Badge tone="warning">곧 마감</Badge>} />
    </List>
  );
}
