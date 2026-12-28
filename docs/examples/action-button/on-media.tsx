import { useState } from "react";
import { ActionButton, HStack } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function OnMedia() {
  const [playing, setPlaying] = useState(false);

  return (
    <HStack gap="x4">
      <ActionButton variant="clear" icon={icon("M18 6.5v11L9.5 12zM6 6.5v11")} aria-label="이전 곡" />
      <ActionButton
        variant="clear"
        size="large"
        icon={playing ? icon("M8.5 6v12M15.5 6v12") : icon("M8.5 5.5v13L18.5 12z")}
        aria-label={playing ? "잠시 멈추기" : "재생하기"}
        onClick={() => setPlaying(!playing)}
      />
      <ActionButton variant="clear" icon={icon("M6 6.5v11l8.5-5.5zM18 6.5v11")} aria-label="다음 곡" />
    </HStack>
  );
}
