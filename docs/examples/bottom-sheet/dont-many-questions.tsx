import { ActionButton, GlassSurface, RadioGroup, RadioGroupItem, Slider, Switch, Text } from "@mulbit/react";

/** The open look, drawn: a picture of a sheet has nothing to swipe away. */
export default function DontManyQuestions() {
  return (
    <GlassSurface material="thick" elevation="floating" style={{ display: "grid", gap: 14, width: "min(100%, 300px)", padding: "24px 20px 20px", borderRadius: 40 }}>
      <Text textStyle="t7" weight="bold">
        설정
      </Text>
      <RadioGroup aria-label="정렬" defaultValue="near" orientation="horizontal">
        <RadioGroupItem value="near" label="가까운 순" />
        <RadioGroupItem value="popular" label="많이 찾는 순" />
      </RadioGroup>
      <Switch label="지도에 사진 보이기" labelPosition="start" />
      <Slider label="거리" defaultValue={3} max={10} />
      <ActionButton size="large">적용하기</ActionButton>
    </GlassSurface>
  );
}
