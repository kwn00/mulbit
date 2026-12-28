import { GlassSurface, Text } from "@mulbit/react";

const materials = {
  clear: "사진 위의 컨트롤",
  thin: "작은 버튼과 칩",
  regular: "바와 버튼 묶음",
  thick: "메뉴와 창",
  brand: "가장 중요한 행동",
  neutral: "색 없는 강조",
  critical: "되돌릴 수 없는 일",
} as const;

export default function Materials() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12, maxWidth: 620 }}>
      {(Object.keys(materials) as Array<keyof typeof materials>).map((material) => (
        // clear 유리는 뒤를 어둡게 해야 글자가 읽힙니다.
        <div key={material} style={{ borderRadius: 24, background: material === "clear" ? "var(--mulbit-material-dim)" : undefined }}>
          <GlassSurface material={material} elevation="bar" style={{ display: "grid", alignContent: "end", width: 144, height: 104, padding: 16 }}>
            <Text weight="semibold" tone="inherit">
              {material}
            </Text>
            <Text textStyle="t3" tone="inherit">
              {materials[material]}
            </Text>
          </GlassSurface>
        </div>
      ))}
    </div>
  );
}
