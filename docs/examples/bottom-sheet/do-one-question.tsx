import { ActionButton, GlassSurface, RadioGroup, RadioGroupItem, Text } from "@mulbit/react";

/** The open look, drawn: a picture of a sheet has nothing to swipe away. */
export default function DoOneQuestion() {
  return (
    <GlassSurface material="thick" elevation="floating" style={{ display: "grid", alignContent: "space-between", gap: 14, minHeight: 298, width: "min(100%, 300px)", padding: "24px 20px 20px", borderRadius: 40 }}>
      <Text textStyle="t7" weight="bold">
        정렬
      </Text>
      <RadioGroup aria-label="정렬" defaultValue="near">
        <RadioGroupItem value="near" label="가까운 순" />
        <RadioGroupItem value="popular" label="많이 찾는 순" />
        <RadioGroupItem value="new" label="새로 생긴 순" />
      </RadioGroup>
      <ActionButton size="large">적용하기</ActionButton>
    </GlassSurface>
  );
}
