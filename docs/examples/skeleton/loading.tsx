import { useEffect, useState } from "react";
import { ActionButton, Avatar, List, ListItem, Skeleton, VStack } from "@mulbit/react";

const people = [
  { name: "김하늘", message: "내일 열 시에 역 앞에서 만나요" },
  { name: "이서준", message: "사진 잘 받았어요" },
  { name: "박나래", message: "저는 바다 쪽 방이 좋아요" },
];

export default function Loading() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 2500);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <VStack gap="x4" align="center" style={{ width: "min(100%, 360px)" }}>
      <List variant="inset" aria-label="대화" aria-busy={loading} style={{ width: "100%" }}>
        {loading
          ? people.map(({ name }) => (
              <ListItem
                key={name}
                prefix={<Skeleton width={40} height={40} radius="full" />}
                title={<Skeleton width="30%" />}
                description={<Skeleton width="75%" />}
              />
            ))
          : people.map(({ name, message }) => (
              <ListItem key={name} prefix={<Avatar fallback={name[0]} />} title={name} description={message} />
            ))}
      </List>
      <ActionButton variant="glass" size="small" onClick={() => setLoading(true)}>
        다시 불러오기
      </ActionButton>
    </VStack>
  );
}
