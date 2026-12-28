import { ActionButton, Card, HStack, Popover, Text } from "@mulbit/react";

const Question = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9.200 9.200a2.900 2.900 0 1 1 4.300 2.500c-.9.500-1.500 1.100-1.500 2.100v.2M12 17.200h.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" />
  </svg>
);

export default function Explanation() {
  return (
    <Card style={{ width: "min(100%, 320px)" }}>
      <HStack justify="between">
        <HStack gap="x1">
          <Text tone="neutralMuted">남은 저장 공간</Text>
          <Popover.Root>
            <Popover.Trigger render={<ActionButton variant="ghost" size="xsmall" icon={<Question />} aria-label="저장 공간 계산 방법" />} />
            <Popover.Content
              title="함께 쓰는 공간이에요"
              description="사진과 메모, 휴지통에 있는 것까지 더해서 계산해요. 휴지통을 비우면 바로 늘어나요."
              showCloseButton
            />
          </Popover.Root>
        </HStack>
        <Text textStyle="t7" weight="semibold">
          12.4GB
        </Text>
      </HStack>
    </Card>
  );
}
