/** What the reader and the system can change about glass: `row` picks one of the rows. */
import { type CSSProperties, type ReactNode, useState } from "react";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { concentric, refreshLenses } from "../../../src/glass/index.ts";

const row = { display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" } as const;

function Panes({ name }: { name: string }) {
  return (
    <>
      <GlassSurface shape="pill" elevation="bar" style={{ padding: "14px 20px" }}>{name}</GlassSurface>
      <GlassSurface material="thick" elevation="floating" style={{ padding: 16, width: 130, height: 110 }}>
        글자를 읽는 판
      </GlassSurface>
      <GlassSurface material="brand" shape="pill" style={{ padding: "12px 18px" }}>저장</GlassSurface>
    </>
  );
}

const settings: Array<[string, Record<string, string>]> = [
  ["보통", {}],
  ["reduced", { "data-mulbit-transparency": "reduced" }],
  ["contrast", { "data-mulbit-contrast": "more" }],
  ["none", { "data-mulbit-transparency": "none" }],
  ["clear", { "data-mulbit-glass": "clear" }],
  ["tinted", { "data-mulbit-glass": "tinted" }],
  ["refraction off", { "data-mulbit-refraction": "off" }],
];

function Sizes() {
  return (
    <div style={row}>
      {[36, 44, 62, 100, 160, 240].map((size) => (
        <GlassSurface key={size} elevation="floating" shape={size < 63 ? "pill" : "rounded"} style={{ width: size * 1.3, maxWidth: "100%", boxSizing: "border-box", height: size, display: "grid", placeItems: "center" }}>
          {size}
        </GlassSurface>
      ))}
    </div>
  );
}

function Nested() {
  return (
    <GlassSurface elevation="floating" style={{ padding: 10, width: 220, height: 150, display: "grid", gap: 8 }}>
      {[0, 1].map((each) => (
        <div key={each} style={{ ...(concentric(10, 6) as CSSProperties), background: "var(--mulbit-color-bg-on-glass-weak)" }} />
      ))}
    </GlassSurface>
  );
}

function Appearing() {
  const [there, setThere] = useState(false);
  return (
    <div style={{ ...row, minHeight: 120 }}>
      <button type="button" id="toggle" onClick={() => setThere(!there)}>나타나기</button>
      {there && <GlassSurface id="pane" materialize material="clear" shape="pill" style={{ width: 100, height: 100 }} />}
    </div>
  );
}

const rows: Record<string, () => ReactNode> = {
  settings: () =>
    settings.map(([name, attributes]) => (
      <div key={name} style={row} {...attributes}>
        <Panes name={name} />
      </div>
    )),
  tinting: () =>
    [0, 0.25, 0.5, 0.75, 1].map((tinting) => (
      <div key={tinting} style={{ ...row, "--mulbit-glass-tinting": tinting } as CSSProperties} ref={refreshLenses}>
        <Panes name={String(tinting)} />
      </div>
    )),
  sizes: Sizes,
  nested: Nested,
  appearing: Appearing,
};

export default function Scene() {
  const only = new URLSearchParams(location.search).get("row");
  return (
    <main style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 14, padding: 20 }}>
      {Object.entries(rows).map(([name, Row]) => (!only || only === name) && <section key={name} aria-label={name} style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 14 }}><Row /></section>)}
    </main>
  );
}
