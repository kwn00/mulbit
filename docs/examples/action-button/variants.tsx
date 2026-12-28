import { ActionButton, HStack } from "@mulbit/react";

export default function Variants() {
  return (
    <HStack gap="x3" wrap justify="center">
      <ActionButton variant="brandSolid">brandSolid</ActionButton>
      <ActionButton variant="neutralSolid">neutralSolid</ActionButton>
      <ActionButton variant="criticalSolid">criticalSolid</ActionButton>
      <ActionButton variant="glass">glass</ActionButton>
    </HStack>
  );
}
