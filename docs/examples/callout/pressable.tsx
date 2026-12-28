import { useState } from "react";
import { Callout, VStack } from "@mulbit/react";

export default function Pressable() {
  const [read, setRead] = useState(false);
  return (
    <VStack gap="x3" style={{ width: "min(100%, 420px)" }}>
      <Callout
        tone={read ? "neutral" : "informative"}
        title="내일 새벽 2시에 점검해요"
        description="멈추는 기능이 무엇인지 확인해 보세요."
        onClick={() => setRead(true)}
      />
      <Callout title="개인정보 처리방침이 바뀌어요" render={<a href="#callout--pressable" />} />
    </VStack>
  );
}
