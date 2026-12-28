import { HStack, ToggleButton } from "@mulbit/react";

const icon = (d: string, fill = "none") => (
  <svg viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const bookmark = "M7 4h10v16l-5-4-5 4z";
const heart = "M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z";

export default function Icons() {
  return (
    <HStack gap="x3" wrap justify="center">
      <ToggleButton variant="glass" defaultPressed prefixIcon={icon(bookmark)} pressedIcon={icon(bookmark, "currentColor")}>
        나중에 읽기
      </ToggleButton>
      <ToggleButton variant="glass" icon={icon(heart)} pressedIcon={icon(heart, "currentColor")} aria-label="좋아요" />
    </HStack>
  );
}
