import { useState } from "react";
import { Card, List, ListItem, SegmentedControl, SegmentedControlItem, VStack } from "@mulbit/react";

const lines = {
  bus: [
    ["7016", "4분 뒤 도착"],
    ["272", "9분 뒤 도착"],
    ["종로11", "13분 뒤 도착"],
  ],
  subway: [
    ["3호선 대화행", "2분 뒤 도착"],
    ["3호선 오금행", "6분 뒤 도착"],
    ["5호선 방화행", "7분 뒤 도착"],
  ],
};

export default function Selected() {
  const [kind, setKind] = useState("bus");
  const [line, setLine] = useState("272");

  return (
    <VStack gap="x4" align="center" style={{ width: "min(100%, 320px)" }}>
      <SegmentedControl variant="glass" aria-label="교통수단" value={kind} onValueChange={setKind}>
        <SegmentedControlItem value="bus">버스</SegmentedControlItem>
        <SegmentedControlItem value="subway">지하철</SegmentedControlItem>
      </SegmentedControl>
      <Card padding="none" style={{ width: "100%" }}>
        <List>
          {lines[kind as keyof typeof lines].map(([name, time]) => (
            <ListItem key={name} title={name} suffix={time} selected={name === line} onClick={() => setLine(name!)} />
          ))}
        </List>
      </Card>
    </VStack>
  );
}
