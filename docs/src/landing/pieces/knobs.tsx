import { useState } from "react";
import { SegmentedControl, SegmentedControlItem, Slider, Switch, ThemeScope } from "@mulbit/react";

const HOURS = [
  { value: "dawn", name: "새벽", dark: false },
  { value: "leaf", name: "한낮", dark: false },
  { value: "dusk", name: "저녁", dark: true },
] as const;

/** Three controls whose thumbs lift into lenses. Each of them changes the picture they lie on. */
export function Knobs() {
  const [hour, setHour] = useState<string>("dawn");
  const [near, setNear] = useState(35);
  const [turned, setTurned] = useState(false);
  return (
    <ThemeScope className="knobs" theme={HOURS.find(({ value }) => value === hour)!.dark ? "dark" : "light"}>
      {HOURS.map(({ value }) => (
        <div
          key={value}
          className="knobs-picture"
          data-shown={value === hour || undefined}
          style={{ backgroundImage: `url("./bg/${value}.webp")`, transform: `scale(${(turned ? -1 : 1) * (1 + near / 50)}, ${1 + near / 50})` }}
        />
      ))}
      <div className="knobs-row">
        <SegmentedControl variant="glass" aria-label="시간" value={hour} onValueChange={setHour}>
          {HOURS.map(({ value, name }) => (
            <SegmentedControlItem key={value} value={value}>
              {name}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
        <div>
          <Slider aria-label="배경 확대" value={near} onValueChange={setNear} />
          <Switch aria-label="배경 좌우 바꾸기" checked={turned} onCheckedChange={setTurned} />
        </div>
      </div>
    </ThemeScope>
  );
}
