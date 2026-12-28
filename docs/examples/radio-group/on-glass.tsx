import { GlassSurface, RadioGroup, RadioGroupItem } from "@mulbit/react";

export default function OnGlass() {
  return (
    <GlassSurface material="regular" elevation="floating" style={{ width: "min(100%, 320px)", padding: 24, borderRadius: 32 }}>
      <RadioGroup label="지도 모양" tone="neutral" defaultValue="chart">
        <RadioGroupItem value="chart" label="해도" description="수심과 등대를 보여줘요" />
        <RadioGroupItem value="photo" label="위성 사진" description="물색과 모래톱이 보여요" />
      </RadioGroup>
    </GlassSurface>
  );
}
