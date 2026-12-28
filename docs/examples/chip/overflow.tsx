import { Card, CardBody, CardHeader, ChipGroup, ChipGroupItem, Text } from "@mulbit/react";

const moods = ["전체", "조용한", "햇살 좋은", "바다가 보이는", "오래된", "새로 생긴", "밤늦게 여는"];

export default function Overflow() {
  return (
    <div style={{ width: "min(100%, 340px)", borderRadius: 40, overflow: "hidden", background: "var(--mulbit-color-bg-layer-basement)", padding: "24px 0 20px" }}>
      <Text as="h3" textStyle="sectionTitle" style={{ paddingInline: 20 }}>
        가까운 찻집
      </Text>
      <ChipGroup overflow="scroll" defaultValue="전체" aria-label="분위기" style={{ margin: "8px 0", paddingInline: 16 }}>
        {moods.map((mood) => (
          <ChipGroupItem key={mood} value={mood}>
            {mood}
          </ChipGroupItem>
        ))}
      </ChipGroup>
      <Card style={{ marginInline: 16 }}>
        <CardHeader title="솔숲 찻집" description="걸어서 6분, 밤 10시까지" />
        <CardBody>
          <Text tone="neutralMuted">창가 자리에서 소나무 사이로 바다가 보여요.</Text>
        </CardBody>
      </Card>
    </div>
  );
}
