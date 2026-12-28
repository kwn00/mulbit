import { ChipGroup, ChipGroupItem } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Preview() {
  return (
    <ChipGroup variant="glass" defaultValue="beach" aria-label="둘러볼 곳" style={{ justifyContent: "center", maxWidth: 380 }}>
      <ChipGroupItem value="all">전체</ChipGroupItem>
      <ChipGroupItem value="beach" prefixIcon={icon("M3 9.5c3-3 6-3 9 0s6 3 9 0M3 15.5c3-3 6-3 9 0s6 3 9 0")}>
        바닷가
      </ChipGroupItem>
      <ChipGroupItem value="forest" prefixIcon={icon("M12 3l6 8h-3.5l4 5.5h-13l4-5.5H6zM12 16.5V21")}>
        숲길
      </ChipGroupItem>
      <ChipGroupItem value="cafe" prefixIcon={icon("M5 9h11v5.5a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 5 14.5zM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3.5v2M12.5 3.5v2")}>
        카페
      </ChipGroupItem>
      <ChipGroupItem value="view" prefixIcon={icon("M3 18l6-9 4 5.5 2.5-3L21 18zM16.5 7.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z")}>
        전망대
      </ChipGroupItem>
      <ChipGroupItem value="market">시장</ChipGroupItem>
    </ChipGroup>
  );
}
