import { useState } from "react";
import { Card, Field } from "@mulbit/react";

const colors = [
  { name: "바다", value: "#0b8094" },
  { name: "이끼", value: "#3f7d3a" },
  { name: "노을", value: "#cf5a2b" },
  { name: "포도", value: "#6b4bb8" },
];

export default function OwnInput() {
  const [color, setColor] = useState("바다");

  return (
    <Card style={{ width: "min(100%, 320px)" }}>
      <Field group label="표지 색" description={<span id="cover-note">책장에서 이 색으로 보여요</span>}>
        <div role="radiogroup" aria-label="표지 색" aria-describedby="cover-note" style={{ display: "flex", gap: 12 }}>
          {colors.map(({ name, value }) => (
            <input
              key={name}
              type="radio"
              name="cover"
              value={name}
              aria-label={name}
              checked={name === color}
              onChange={() => setColor(name)}
              style={{
                appearance: "none",
                width: 44,
                height: 44,
                margin: 0,
                borderRadius: "50%",
                background: value,
                boxShadow: name === color ? "inset 0 0 0 3px var(--mulbit-color-bg-layer-default), 0 0 0 2px var(--mulbit-color-fg-neutral)" : undefined,
                cursor: "pointer",
              }}
            />
          ))}
        </div>
      </Field>
    </Card>
  );
}
