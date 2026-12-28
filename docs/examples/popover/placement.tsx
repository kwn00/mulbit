import { ActionButton, HStack, Popover } from "@mulbit/react";

const sides = ["top", "bottom", "left", "right"] as const;

export default function Placement() {
  return (
    <HStack gap="x3" wrap justify="center">
      {sides.map((side) => (
        <Popover.Root key={side}>
          <Popover.Trigger render={<ActionButton variant="glass">{side}</ActionButton>} />
          <Popover.Content side={side} sideOffset={8} title="물이 빠지는 시간" description="오늘은 오후 두 시 반부터 네 시간 동안 걸을 수 있어요." style={{ width: 240 }} />
        </Popover.Root>
      ))}
    </HStack>
  );
}
