import { Badge, HStack, List, ListItem } from "@mulbit/react";

export default function DontMany() {
  return (
    <List variant="inset" style={{ width: 280 }}>
      <ListItem
        title="새벽 바다 수영"
        description={
          <HStack gap="x1" wrap render={<span />} style={{ paddingBlockStart: 4 }}>
            <Badge variant="solid" tone="warning">
              곧 마감
            </Badge>
            <Badge variant="solid" tone="positive">
              초보 환영
            </Badge>
            <Badge variant="solid" tone="informative">
              장비 대여
            </Badge>
            <Badge variant="solid" tone="brand">
              인기
            </Badge>
          </HStack>
        }
      />
    </List>
  );
}
