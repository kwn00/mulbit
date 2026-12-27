import { ActionButton, GlassSurface, Slider, Switch } from "mulbit";

export default function Preview() {
  return (
    <GlassSurface material="regular" elevation="floating" style={{ width: "min(100%, 340px)", padding: 24, borderRadius: 32, display: "grid", gap: 20 }}>
      <Switch defaultChecked labelPosition="start" label="잔잔한 물소리" description="잠들 때까지 들려드려요" />
      <Slider label="크기" defaultValue={40} showValue />
      <ActionButton fullWidth>지금 재생</ActionButton>
    </GlassSurface>
  );
}
