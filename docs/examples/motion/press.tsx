import { ActionButton, Card, CardHeader, HStack, VStack } from "@mulbit/react";

export default function Press() {
  return (
    <VStack gap="x5" align="center" style={{ width: "min(100%, 320px)" }}>
      <HStack gap="x3">
        <ActionButton variant="glass" size="large">
          끌려오는 유리
        </ActionButton>
        <ActionButton size="large">색유리</ActionButton>
      </HStack>
      <Card onClick={() => {}}>
        <CardHeader title="가라앉는 면" description="불투명한 카드는 조금 줄어들어요." />
      </Card>
    </VStack>
  );
}
