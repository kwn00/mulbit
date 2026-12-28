import { Slider, useGlassTinting } from "@mulbit/react";

const MARKS = [{ value: 0.5 }];

/** How much the glass of this site shows, for whoever reads it. */
export function TintingSlider() {
  const { tinting, setTinting } = useGlassTinting();
  return (
    <div className="tinting">
      <Slider label="유리의 진하기" hideLabel value={tinting} onValueChange={setTinting} min={0} max={1} step={0.05} marks={MARKS} format={{ style: "percent" }} />
      <p aria-hidden>
        <span>맑게</span>
        <span>진하게</span>
      </p>
    </div>
  );
}
