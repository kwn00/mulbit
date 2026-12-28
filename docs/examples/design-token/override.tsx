import { type CSSProperties, useState } from "react";
import { ActionButton, Card, Checkbox, SegmentedControl, SegmentedControlItem, Slider, Switch, VStack } from "@mulbit/react";

const brand = (solid: string, pressed: string) =>
  ({
    "--mulbit-color-bg-brand-solid": solid,
    "--mulbit-color-bg-brand-solid-pressed": pressed,
    "--mulbit-material-tint-brand": `${pressed}c2`,
  }) as CSSProperties;

const brands: Record<string, CSSProperties> = {
  물빛: {},
  포도: brand("#713dac", "#532981"),
  단풍: brand("#b3400e", "#8a2f08"),
};

export default function Override() {
  const [name, setName] = useState("포도");
  return (
    <VStack gap="x5" align="center" style={{ width: "min(100%, 340px)", ...brands[name] }}>
      <SegmentedControl variant="glass" aria-label="브랜드 색" value={name} onValueChange={setName}>
        {Object.keys(brands).map((each) => (
          <SegmentedControlItem key={each} value={each}>
            {each}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <Card style={{ width: "100%" }}>
        <Switch label="새 소식 받기" defaultChecked />
        <Checkbox label="밤에는 조용히" defaultChecked />
        <Slider label="소리 크기" defaultValue={60} />
      </Card>
      <ActionButton size="large">설정 저장</ActionButton>
    </VStack>
  );
}
