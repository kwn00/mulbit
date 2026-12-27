import type { ReactNode } from "react";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { ToggleButton } from "../../../src/components/toggle-button/index.ts";

const line = (d: string, fill = "none") => (
  <svg viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const HEART = "M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.300a4.3 4.3 0 0 1 7.500 2.500C19.500 15.400 12 20 12 20z";
const BELL = "M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500h4";
const heart = { icon: line(HEART), pressedIcon: line(HEART, "currentColor") };
const bell = { prefixIcon: line(BELL), pressedIcon: line(BELL, "currentColor") };
const row = { display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" } as const;
const Row = ({ children, name }: { children: ReactNode; name: string }) => (
  <div style={row} data-row={name}>
    {children}
  </div>
);

export default function Scene() {
  return (
    <div style={{ padding: 24, display: "grid", gap: 18, justifyItems: "start" }}>
      {(["glass", "filled"] as const).map((variant) =>
        (["brand", "neutral"] as const).map((tone) => (
          <Row key={variant + tone} name={`${variant}-${tone}`}>
            <ToggleButton variant={variant} tone={tone} {...bell}>
              새 글 알림
            </ToggleButton>
            <ToggleButton variant={variant} tone={tone} defaultPressed {...bell}>
              새 글 알림
            </ToggleButton>
            <ToggleButton variant={variant} tone={tone} {...heart} aria-label="좋아요" />
            <ToggleButton variant={variant} tone={tone} defaultPressed {...heart} aria-label="좋아요" />
            <ToggleButton variant={variant} tone={tone}>
              굵게
            </ToggleButton>
            <ToggleButton variant={variant} tone={tone} defaultPressed>
              굵게
            </ToggleButton>
          </Row>
        )),
      )}
      {(["large", "small", "xsmall"] as const).map((size) => (
        <Row key={size} name={size}>
          <ToggleButton size={size} variant="glass" {...bell}>
            새 글 알림
          </ToggleButton>
          <ToggleButton size={size} variant="glass" defaultPressed {...bell}>
            새 글 알림
          </ToggleButton>
          <ToggleButton size={size} {...heart} aria-label="좋아요" />
          <ToggleButton size={size} defaultPressed {...heart} aria-label="좋아요" />
        </Row>
      ))}
      <Row name="disabled">
        <ToggleButton variant="glass" disabled {...bell}>
          새 글 알림
        </ToggleButton>
        <ToggleButton variant="glass" disabled defaultPressed {...bell}>
          새 글 알림
        </ToggleButton>
        <ToggleButton disabled {...bell}>
          새 글 알림
        </ToggleButton>
        <ToggleButton disabled defaultPressed {...bell}>
          새 글 알림
        </ToggleButton>
      </Row>
      <GlassSurface material="regular" elevation="floating" style={{ padding: 16, ...row }}>
        <ToggleButton {...bell}>새 글 알림</ToggleButton>
        <ToggleButton defaultPressed {...bell}>
          새 글 알림
        </ToggleButton>
        <ToggleButton variant="glass" {...heart} aria-label="좋아요" />
        <ToggleButton variant="glass" defaultPressed {...heart} aria-label="좋아요" />
        <ToggleButton disabled {...bell}>
          새 글 알림
        </ToggleButton>
        <ToggleButton disabled defaultPressed {...bell}>
          새 글 알림
        </ToggleButton>
      </GlassSurface>
    </div>
  );
}
