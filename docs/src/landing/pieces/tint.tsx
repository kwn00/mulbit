import { GlassSurface, ThemeScope } from "@mulbit/react";
import { TintingSlider } from "../../shell/tinting.tsx";

/** The same choice as in the header, over something that shows what it does. */
export function Tint() {
  return (
    <ThemeScope className="tint" theme="light" style={{ backgroundImage: 'url("./bg/patchwork.webp")' }}>
      <GlassSurface className="tint-pane" elevation="floating">
        <p>
          <strong>18°</strong>
          <span>협재 해변, 맑음</span>
        </p>
        <TintingSlider />
      </GlassSurface>
    </ThemeScope>
  );
}
