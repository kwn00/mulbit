import { useState } from "react";
import { ActionButton, BottomSheet, Card, CardHeader, List, ListItem, RadioGroup, RadioGroupItem } from "@mulbit/react";

const places = [
  { name: "초록 온실", distance: 0.8, visits: 320 },
  { name: "물안개 전망대", distance: 0.4, visits: 128 },
  { name: "모래톱 산책로", distance: 1.2, visits: 451 },
];
const sorts = { near: "가까운 순", popular: "많이 찾는 순" };
type Sort = keyof typeof sorts;

export default function Controlled() {
  const [open, setOpen] = useState(false);
  const [sort, setSort] = useState<Sort>("near");
  const [draft, setDraft] = useState<Sort>(sort);
  const sorted = [...places].sort((a, b) => (sort === "near" ? a.distance - b.distance : b.visits - a.visits));

  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <CardHeader
        title="산책로"
        trailing={
          <BottomSheet.Root
            open={open}
            onOpenChange={(next) => {
              setOpen(next);
              if (next) setDraft(sort);
            }}
          >
            <BottomSheet.Trigger render={<ActionButton variant="neutralWeak" size="small">{sorts[sort]}</ActionButton>} />
            <BottomSheet.Content title="정렬">
              <BottomSheet.Body>
                <RadioGroup aria-label="정렬" value={draft} onValueChange={(value) => setDraft(value as Sort)}>
                  <RadioGroupItem value="near" label={sorts.near} />
                  <RadioGroupItem value="popular" label={sorts.popular} />
                </RadioGroup>
              </BottomSheet.Body>
              <BottomSheet.Footer>
                <ActionButton
                  size="large"
                  onClick={() => {
                    setSort(draft);
                    setOpen(false);
                  }}
                >
                  적용하기
                </ActionButton>
              </BottomSheet.Footer>
            </BottomSheet.Content>
          </BottomSheet.Root>
        }
      />
      <List bleed>
        {sorted.map((place) => (
          <ListItem key={place.name} title={place.name} description={`${place.visits}명이 다녀갔어요`} suffix={`${place.distance}km`} />
        ))}
      </List>
    </Card>
  );
}
