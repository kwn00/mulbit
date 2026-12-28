import { ActionButton, Card, ResultSection } from "@mulbit/react";

export default function DoNextStep() {
  return (
    <Card padding="none" style={{ width: "min(100%, 300px)" }}>
      <ResultSection
        size="medium"
        style={{ paddingBlock: 20 }}
        title="사진을 올리지 못했어요"
        description="남은 저장 공간보다 사진이 커요."
        primaryAction={
          <ActionButton size="small" variant="neutralWeak">
            저장 공간 정리하기
          </ActionButton>
        }
      />
    </Card>
  );
}
