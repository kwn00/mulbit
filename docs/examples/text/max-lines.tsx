import { useState } from "react";
import { ActionButton, Card, Text, VStack } from "@mulbit/react";

export default function MaxLines() {
  const [open, setOpen] = useState(false);

  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <VStack gap="x1">
        <Text weight="semibold" maxLines={1}>
          겨울 바다를 처음 만나는 사람들을 위한 느린 산책 모임
        </Text>
        <Text as="p" textStyle="t4" tone="neutralMuted" maxLines={open ? undefined : 2}>
          등대에서 만나 한 시간쯤 천천히 걸어요. 중간에 찻집에 들러 몸을 녹이고, 물이 빠지면 바위 사이의 작은 웅덩이를
          구경해요. 비가 오면 하루 미뤄요.
        </Text>
      </VStack>
      <ActionButton size="small" variant="neutralWeak" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "접기" : "더 보기"}
      </ActionButton>
    </Card>
  );
}
