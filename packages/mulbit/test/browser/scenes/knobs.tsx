import type { CSSProperties } from "react";
import { SegmentedControl, SegmentedControlItem } from "../../../src/components/segmented-control/index.ts";
import { Slider } from "../../../src/components/slider/index.ts";
import { Switch } from "../../../src/components/switch/index.ts";

/** A slider, a switch and a row of symbols close to each other on a plain page, to be seen very large (`--dpr 6`). */
const Symbol = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const symbols = {
  보관함: "M3 7a2 2 0 0 1 2-2h4l2.500 2.500H19a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM6 11h12",
  책갈피: "M7 3.500h10a1 1 0 0 1 1 1V21l-6-5-6 5V4.500a1 1 0 0 1 1-1z",
  찾기: "M10.500 4a6.500 6.500 0 1 1 0 13 6.500 6.500 0 0 1 0-13zM15.500 15.500L21 21",
  알림: "M12 4l9.500 16.500h-19zM12 10v4.500M12 17.500v.01",
};
const at = (left: number, top: number, more: CSSProperties = {}): CSSProperties => ({ position: "absolute", left, top, ...more });
const blue = {
  "--mulbit-color-bg-brand-solid": "rgb(0 106 246)",
  "--mulbit-color-bg-brand-solid-pressed": "rgb(0 96 220)",
} as CSSProperties;

export default function Scene() {
  return (
    <div style={{ ...blue, position: "relative", width: 288, height: 162, background: location.search.includes("bg=") ? undefined : "rgb(244 243 246)" }}>
      <div style={at(28.5, 38.5, { width: 230.6 })}>
        <Slider aria-label="밝기" defaultValue={27} />
      </div>
      <div style={at(28.9, 93.4)}>
        <Switch aria-label="알림" />
      </div>
      <div style={at(121.5, 90.9)}>
        <SegmentedControl aria-label="보기" defaultValue="보관함" size="small">
          {Object.entries(symbols).map(([name, d]) => (
            <SegmentedControlItem key={name} value={name} aria-label={name} icon={<Symbol d={d} />} style={{ height: 29, width: 33.5, padding: 0 }} />
          ))}
        </SegmentedControl>
      </div>
    </div>
  );
}
