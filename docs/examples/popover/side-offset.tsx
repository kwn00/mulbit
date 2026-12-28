import { useState } from "react";
import { ActionButton, HStack, Popover, Slider } from "@mulbit/react";

function Volume({ name, sideOffset }: { name: string; sideOffset?: number }) {
  const [volume, setVolume] = useState(60);
  return (
    <Popover.Root>
      <Popover.Trigger render={<ActionButton variant="glass">{`${name} ${volume}`}</ActionButton>} />
      <Popover.Content title={`${name} 크기`} sideOffset={sideOffset} style={{ width: 260 }}>
        <Slider aria-label={`${name} 크기`} value={volume} onValueChange={setVolume} />
      </Popover.Content>
    </Popover.Root>
  );
}

export default function SideOffset() {
  return (
    <HStack gap="x4" wrap justify="center" style={{ marginBottom: 120 }}>
      <Volume name="파도" />
      <Volume name="빗소리" sideOffset={8} />
    </HStack>
  );
}
