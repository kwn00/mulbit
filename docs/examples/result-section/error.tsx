import { useState } from "react";
import { ActionButton, Card, ResultSection } from "@mulbit/react";

export default function ErrorResult() {
  const [trying, setTrying] = useState(false);

  function retry() {
    setTrying(true);
    setTimeout(() => setTrying(false), 1600);
  }

  return (
    <Card padding="none" style={{ width: "min(100%, 380px)" }}>
      <ResultSection
        role="alert"
        title="지도를 불러오지 못했어요"
        description="인터넷에 연결되어 있는지 확인하고 다시 시도해 주세요."
        primaryAction={
          <ActionButton variant="neutralSolid" loading={trying} onClick={retry}>
            다시 시도
          </ActionButton>
        }
        secondaryAction={<ActionButton variant="ghost">받아 둔 지도 보기</ActionButton>}
      />
    </Card>
  );
}
