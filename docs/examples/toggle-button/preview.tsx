import { HStack, ToggleButton } from "@mulbit/react";

const icon = (d: string, fill = "none") => (
  <svg viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const bell = "M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4";
const heart = "M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z";

export default function Preview() {
  return (
    <HStack gap="x3">
      <ToggleButton variant="glass" size="large" defaultPressed prefixIcon={icon(bell)} pressedIcon={icon(bell, "currentColor")}>
        새 글 알림
      </ToggleButton>
      <ToggleButton variant="glass" size="large" icon={icon(heart)} pressedIcon={icon(heart, "currentColor")} aria-label="좋아요" />
    </HStack>
  );
}
