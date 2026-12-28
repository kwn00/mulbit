import { ActionButton, Callout, VStack } from "@mulbit/react";

export default function Action() {
  return (
    <VStack gap="x3" style={{ width: "min(100%, 460px)" }}>
      <Callout
        tone="warning"
        title="저장 공간이 거의 찼어요"
        action={
          <ActionButton size="xsmall" variant="neutralWeak">
            정리하기
          </ActionButton>
        }
      />
      <Callout
        tone="critical"
        title="이번 달 요금을 내지 못했어요"
        description="등록한 카드의 유효 기간이 지났어요. 6월 3일까지 바꾸지 않으면 자동 결제가 멈춰요."
        action={
          <ActionButton size="xsmall" variant="neutralWeak">
            카드 바꾸기
          </ActionButton>
        }
      />
    </VStack>
  );
}
