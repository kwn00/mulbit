import { HStack, ToggleButton } from "@mulbit/react";

export default function DoSteadyLabel() {
  return (
    <HStack gap="x3">
      <ToggleButton variant="glass">새 글 알림</ToggleButton>
      <ToggleButton variant="glass" defaultPressed>
        새 글 알림
      </ToggleButton>
    </HStack>
  );
}
