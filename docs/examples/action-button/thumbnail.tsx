import { ActionButton, VStack } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <VStack gap="x2_5" align="center">
      <ActionButton size="large">예약하기</ActionButton>
      <ActionButton variant="glass">나중에</ActionButton>
    </VStack>
  );
}
