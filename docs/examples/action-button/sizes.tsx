import { ActionButton, HStack } from "@mulbit/react";

export default function Sizes() {
  return (
    <HStack gap="x3" wrap justify="center">
      <ActionButton size="large">large</ActionButton>
      <ActionButton size="medium">medium</ActionButton>
      <ActionButton size="small">small</ActionButton>
      <ActionButton size="xsmall">xsmall</ActionButton>
    </HStack>
  );
}
