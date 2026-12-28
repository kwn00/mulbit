import { HStack, ToggleButton } from "@mulbit/react";

export default function Sizes() {
  return (
    <HStack gap="x3" wrap justify="center">
      <ToggleButton variant="glass" size="large" defaultPressed>
        large
      </ToggleButton>
      <ToggleButton variant="glass" size="medium" defaultPressed>
        medium
      </ToggleButton>
      <ToggleButton variant="glass" size="small" defaultPressed>
        small
      </ToggleButton>
      <ToggleButton variant="glass" size="xsmall" defaultPressed>
        xsmall
      </ToggleButton>
    </HStack>
  );
}
