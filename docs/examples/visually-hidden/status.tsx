import { useState } from "react";
import { Card, List, ListItem, ToggleChip, VisuallyHidden, VStack } from "@mulbit/react";

const cafes = [
  { name: "물가의 의자", quiet: true, open: "밤 10시까지" },
  { name: "모퉁이 로스터리", quiet: false, open: "저녁 8시까지" },
  { name: "서재와 커피", quiet: true, open: "자정까지" },
];

export default function Status() {
  const [quiet, setQuiet] = useState(false);
  const found = cafes.filter((cafe) => cafe.quiet || !quiet);

  return (
    <VStack gap="x4" align="center" style={{ width: "min(100%, 320px)" }}>
      <ToggleChip variant="glass" pressed={quiet} onPressedChange={setQuiet}>
        조용한 곳만
      </ToggleChip>
      <VisuallyHidden role="status">{`카페 ${found.length}곳`}</VisuallyHidden>
      <Card padding="none" style={{ width: "100%" }}>
        <List aria-label="가까운 카페">
          {found.map((cafe) => (
            <ListItem key={cafe.name} title={cafe.name} suffix={cafe.open} />
          ))}
        </List>
      </Card>
    </VStack>
  );
}
