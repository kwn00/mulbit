import { type ColorMode, SegmentedControl, SegmentedControlItem, useColorMode } from "@mulbit/react";

export default function ColorModeSwitch() {
  const { mode, setMode } = useColorMode();

  return (
    <SegmentedControl variant="glass" aria-label="테마" value={mode} onValueChange={(next) => setMode(next as ColorMode)}>
      <SegmentedControlItem value="system">시스템</SegmentedControlItem>
      <SegmentedControlItem value="light">라이트</SegmentedControlItem>
      <SegmentedControlItem value="dark">다크</SegmentedControlItem>
    </SegmentedControl>
  );
}
