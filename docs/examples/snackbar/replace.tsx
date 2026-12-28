import { useState } from "react";
import { snackbar, ToggleButton } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const Bell = icon("M6 10a6 6 0 1 1 12 0c0 5 2 6.500 2 6.500H4S6 15 6 10zM10 20h4");
const BellOff = icon("M8 5.500A6 6 0 0 1 18 10c0 5 2 6.500 2 6.500H6.500M6 10c0 5-2 6.500-2 6.500M10 20h4M4 4l16 16");

export default function Replace() {
  const [muted, setMuted] = useState(false);

  function change(next: boolean) {
    setMuted(next);
    snackbar({
      id: "mute",
      icon: next ? BellOff : Bell,
      title: next ? "이 대화의 알림을 껐어요" : "이 대화의 알림을 켰어요",
    });
  }

  return (
    <ToggleButton variant="glass" prefixIcon={Bell} pressedIcon={BellOff} pressed={muted} onPressedChange={change}>
      알림 끄기
    </ToggleButton>
  );
}
