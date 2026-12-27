import { type CSSProperties, useEffect, useRef, useState } from "react";
import { attachLens, Slider, supportsLens, Switch } from "mulbit";

const LAYERS = [
  { id: "blur", name: "흐림", text: "뒤 배경의 자잘한 무늬를 지워 글자가 놓일 자리를 만듭니다." },
  { id: "tint", name: "색", text: "밝기를 한쪽으로 모읍니다. 배경이 검정이든 흰색이든 글자가 읽힙니다." },
  { id: "bend", name: "굴절", text: "둥글게 깎인 테두리가 안쪽 풍경을 끌어와 휘어 보입니다." },
  { id: "rim", name: "빛", text: "왼쪽 위에서 들어온 빛이 모서리에 맺히고 반대편으로 빠져나갑니다." },
] as const;
type Layer = (typeof LAYERS)[number]["id"];

/** A pane that can be taken apart into what makes it glass. */
export function MaterialLab() {
  const [on, setOn] = useState<Record<Layer, boolean>>({ blur: true, tint: true, bend: true, rim: true });
  const [depth, setDepth] = useState(56);
  const node = useRef<HTMLDivElement>(null);
  const bends = supportsLens();
  useEffect(() => (on.bend ? attachLens(node.current!, { bezel: 44, depth, dispersion: 0.04 }) : undefined), [on.bend, depth]);

  return (
    <div className="lab">
      <div className="lab-stage" data-mulbit-theme="light">
        <p aria-hidden>
          물 위의 빛은 가만히 있지 않습니다. 유리도 그렇습니다. 뒤에 무엇이 있는지, 어디서 빛이 드는지에 따라 매번 다른 모습이 됩니다. 그래서 색을 칠하는 대신 빛이 지나가는 길을 정했습니다. 얼마나 흐릴지, 어디서 휠지, 어느 모서리가 먼저 밝아질지. 나머지는 뒤에 있는 것이 채웁니다. 사진 위에서는 사진의 색을, 밤에는 밤의 색을 띱니다.
        </p>
        <div
          ref={node}
          className="lab-pane"
          data-rim={on.rim || undefined}
          style={
            {
              backdropFilter: `blur(${on.blur ? 4.5 : 0.6}px) var(--mulbit-glass-lens,) saturate(${on.tint ? 1.7 : 1})`,
              backgroundColor: on.tint ? "#ffffff5c" : "transparent",
            } as CSSProperties
          }
        >
          <strong>물빛</strong>
          <span>네 겹으로 만든 유리</span>
        </div>
      </div>
      <div className="lab-controls">
        {LAYERS.map((layer) => (
          <Switch
            key={layer.id}
            labelPosition="start"
            label={layer.name}
            description={layer.text}
            checked={on[layer.id]}
            disabled={layer.id === "bend" && !bends}
            onCheckedChange={(checked: boolean) => setOn((was) => ({ ...was, [layer.id]: checked }))}
          />
        ))}
        {bends ? (
          <Slider label="뒤까지의 거리" value={depth} onValueChange={(value) => setDepth(value as number)} min={0} max={120} step={4} disabled={!on.bend} showValue />
        ) : (
          <p>이 브라우저는 배경 굴절을 그리지 못해요. 나머지 세 겹만으로 보여드리고 있어요.</p>
        )}
      </div>
    </div>
  );
}
