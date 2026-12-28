import { ActionButton, HStack } from "@mulbit/react";

export default function Preview() {
  return (
    <HStack gap="x3" wrap justify="center">
      <ActionButton size="large">여행 시작하기</ActionButton>
      <ActionButton size="large" variant="glass">
        둘러보기
      </ActionButton>
    </HStack>
  );
}
