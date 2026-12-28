import { Avatar, List, ListItem, Skeleton, VStack } from "@mulbit/react";

export default function DontAnyShape() {
  return (
    <VStack gap="x3" style={{ width: "min(100%, 280px)" }}>
      <List variant="inset" aria-label="함께 가는 사람" aria-busy>
        <ListItem prefix={<Avatar fallback="김" />} title="김하늘" description="서울에서 출발" />
      </List>
      <Skeleton height={28} />
    </VStack>
  );
}
