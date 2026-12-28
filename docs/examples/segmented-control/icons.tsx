import { HStack, SegmentedControl, SegmentedControlItem } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const list = icon("M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01");
const album = icon("M4.500 4.500h6v6h-6zM13.500 4.500h6v6h-6zM4.500 13.500h6v6h-6zM13.500 13.500h6v6h-6z");

export default function Icons() {
  return (
    <HStack gap="x4" wrap justify="center">
      <SegmentedControl variant="glass" aria-label="사진 보기" defaultValue="album">
        <SegmentedControlItem value="list" icon={list}>
          목록
        </SegmentedControlItem>
        <SegmentedControlItem value="album" icon={album}>
          앨범
        </SegmentedControlItem>
      </SegmentedControl>
      <SegmentedControl variant="glass" aria-label="사진 보기" defaultValue="album">
        <SegmentedControlItem value="list" icon={list} aria-label="목록" />
        <SegmentedControlItem value="album" icon={album} aria-label="앨범" />
      </SegmentedControl>
    </HStack>
  );
}
