import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { QuantityPicker } from "../../../src/components/quantity-picker/index.ts";
import { TextField } from "../../../src/components/text-field/index.ts";

const row = { display: "flex", gap: 16, alignItems: "flex-end", flexWrap: "wrap" } as const;
const card = { display: "grid", gap: 20, padding: 24, borderRadius: 32, background: "var(--mulbit-color-bg-layer-default)" } as const;
const sizes = ["small", "medium", "large"] as const;

export default function Scene() {
  return (
    <div style={{ padding: 24, display: "grid", gap: 24, maxWidth: 480 }}>
      <div style={row}>
        {sizes.map((size) => (
          <QuantityPicker key={size} aria-label="수량" variant="glass" size={size} defaultValue={2} max={99} />
        ))}
      </div>
      {/* From one edge of the screen to the other, where there is just room for three with large letters. */}
      <div style={{ display: "flex", gap: 8, width: "100vw", maxWidth: 528, marginInline: -24 }}>
        <QuantityPicker aria-label="시간" defaultValue={1} max={23} />
        <QuantityPicker aria-label="분" defaultValue={5} max={59} />
        <QuantityPicker aria-label="초" defaultValue={0} max={59} />
      </div>
      <div style={card}>
        <div style={row}>
          {sizes.map((size) => (
            <QuantityPicker key={size} aria-label="수량" size={size} defaultValue={1} min={1} max={10} data-testid={size} />
          ))}
        </div>
        <div style={row}>
          <QuantityPicker label="수량" description="한 번에 열 개까지" defaultValue={10} min={1} max={10} />
          <QuantityPicker label="사용할 수 없음" disabled defaultValue={3} />
        </div>
        <QuantityPicker label="인원" errorMessage="한 명보다 많아야 해요" fullWidth size="large" defaultValue={1} max={9999} />
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span>서귀포 농장에서 오늘 아침에 딴 노지 감귤 3kg, 못난이 상자</span>
          <QuantityPicker aria-label="감귤 수량" defaultValue={2} min={1} max={10} />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <QuantityPicker label="상자" defaultValue={3} max={99999} />
          <QuantityPicker label="낱개" defaultValue={12} max={99999} />
        </div>
        <table style={{ width: "100%" }}>
          <tbody>
            <tr>
              <td>서귀포 농장에서 오늘 아침에 딴 노지 감귤 3kg, 못난이 상자</td>
              <td>
                <QuantityPicker aria-label="장바구니 수량" size="small" defaultValue={9} max={999} />
              </td>
            </tr>
          </tbody>
        </table>
        <style>{".zone { width: 180px }"}</style>
        <QuantityPicker aria-label="넓은 수량" defaultValue={2} max={99} classNames={{ root: "zone" }} />
        <TextField label="이름" defaultValue="물빛" />
        <QuantityPicker label="읽기만" readOnly defaultValue={1200} fullWidth />
      </div>
      <GlassSurface material="thick" elevation="floating" style={{ padding: 20, borderRadius: 32 }}>
        <QuantityPicker label="수량" defaultValue={3} max={10} fullWidth />
      </GlassSurface>
    </div>
  );
}
