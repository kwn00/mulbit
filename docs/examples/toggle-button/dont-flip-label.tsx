import { useState } from "react";
import { HStack, ToggleButton } from "@mulbit/react";

export default function DontFlipLabel() {
  const [first, setFirst] = useState(false);
  const [second, setSecond] = useState(true);

  return (
    <HStack gap="x3">
      <ToggleButton variant="glass" pressed={first} onPressedChange={setFirst}>
        {first ? "알림 끄기" : "알림 켜기"}
      </ToggleButton>
      <ToggleButton variant="glass" pressed={second} onPressedChange={setSecond}>
        {second ? "알림 끄기" : "알림 켜기"}
      </ToggleButton>
    </HStack>
  );
}
