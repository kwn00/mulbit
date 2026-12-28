import { useEffect, useState } from "react";
import { ActionButton, Card, List, ListItem, Skeleton, VStack } from "@mulbit/react";

export default function Loading() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 2500);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <VStack gap="x4" align="center" style={{ width: "min(100%, 320px)" }}>
      <Card padding="none" style={{ width: "100%" }} aria-busy={loading}>
        <List>
          {["강릉 안목", "속초 외옹치", "양양 인구"].map((beach, i) => (
            <ListItem
              key={beach}
              title={loading ? <Skeleton width={[88, 104, 72][i]} height={16} /> : beach}
              suffix={loading ? <Skeleton width={56} height={16} /> : ["수온 17도", "수온 16도", "수온 18도"][i]}
            />
          ))}
        </List>
      </Card>
      <ActionButton variant="glass" loading={loading} onClick={() => setLoading(true)}>
        다시 불러오기
      </ActionButton>
    </VStack>
  );
}
