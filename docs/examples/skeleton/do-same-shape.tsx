import { Avatar, List, ListItem, Skeleton } from "@mulbit/react";

export default function DoSameShape() {
  return (
    <List variant="inset" aria-label="함께 가는 사람" aria-busy style={{ width: "min(100%, 280px)" }}>
      <ListItem prefix={<Avatar fallback="김" />} title="김하늘" description="서울에서 출발" />
      <ListItem
        prefix={<Skeleton width={40} height={40} radius="full" />}
        title={<Skeleton width="40%" />}
        description={<Skeleton width="70%" />}
      />
    </List>
  );
}
