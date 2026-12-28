import { useState } from "react";
import { Chip, HStack, List, ListItem, Menu, ToggleChip, VStack } from "@mulbit/react";

const Chevron = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 9.5l6 6 6-6" />
  </svg>
);
const cafes = [
  { name: "물가의 집", minutes: 3, score: 4.6, open: true, parking: false },
  { name: "노을 앞 다방", minutes: 8, score: 4.9, open: true, parking: true },
  { name: "등대 커피", minutes: 12, score: 4.4, open: false, parking: true },
  { name: "솔숲 찻집", minutes: 15, score: 4.8, open: true, parking: true },
];

export default function Filter() {
  const [order, setOrder] = useState("near");
  const [open, setOpen] = useState(true);
  const [parking, setParking] = useState(false);

  const shown = cafes
    .filter((cafe) => (!open || cafe.open) && (!parking || cafe.parking))
    .sort((a, b) => (order === "near" ? a.minutes - b.minutes : b.score - a.score));

  return (
    <VStack gap="x4" style={{ width: "min(100%, 360px)", minHeight: 360 }}>
      <HStack gap="x2" wrap>
        <Menu.Root>
          <Menu.Trigger render={<Chip variant="glass" suffixIcon={Chevron} />}>{order === "near" ? "가까운 순" : "별점 순"}</Menu.Trigger>
          <Menu.Content>
            <Menu.RadioGroup value={order} onValueChange={setOrder} aria-label="정렬">
              <Menu.RadioItem value="near" closeOnClick>
                가까운 순
              </Menu.RadioItem>
              <Menu.RadioItem value="score" closeOnClick>
                별점 순
              </Menu.RadioItem>
            </Menu.RadioGroup>
          </Menu.Content>
        </Menu.Root>
        <ToggleChip variant="glass" pressed={open} onPressedChange={setOpen}>
          지금 열린 곳
        </ToggleChip>
        <ToggleChip variant="glass" pressed={parking} onPressedChange={setParking}>
          주차 가능
        </ToggleChip>
      </HStack>
      <List variant="inset" aria-label="카페">
        {shown.map((cafe) => (
          <ListItem key={cafe.name} title={cafe.name} description={`걸어서 ${cafe.minutes}분`} suffix={cafe.score.toFixed(1)} />
        ))}
      </List>
    </VStack>
  );
}
