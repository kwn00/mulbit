import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { TextArea } from "../../../src/components/text-area/index.ts";
import { TextField } from "../../../src/components/text-field/index.ts";

const long = "물빛은 유리에 어린 빛을 닮은 디자인 시스템이에요. 화면 위에 떠 있는 것만 유리로 만들고, 읽어야 하는 글은 불투명한 면에 둬요. 그래서 배경이 무엇이든 글자가 또렷하게 보여요.";
const stack = { display: "grid", gap: 20, alignContent: "start" } as const;
const card = { ...stack, padding: 24, borderRadius: 32, background: "var(--mulbit-color-bg-layer-default)" } as const;

export default function Scene() {
  return (
    <div style={{ padding: 24, display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", alignItems: "start" }}>
      <div style={card}>
        <TextField label="제목" placeholder="제목을 적어주세요" />
        <TextArea label="후기" placeholder="어떤 점이 좋았나요?" description="다른 사람에게 보여요" maxCount={200} />
        <TextArea label="글에 맞춰 자라요" defaultValue={long} />
        <TextArea label="네 줄까지만" maxRows={4} defaultValue={long + long} />
      </div>
      <div style={card}>
        <TextArea label="작은 필드" size="medium" minRows={2} placeholder="메모" />
        <TextArea label="후기" errorMessage="열 글자보다 길게 적어주세요" defaultValue="좋아요" />
        <TextArea label="고정된 높이" autoResize={false} minRows={2} defaultValue={long} />
        <TextArea label="사용할 수 없음" disabled minRows={2} defaultValue="바꿀 수 없어요" />
        <TextArea label="읽기만" readOnly minRows={2} defaultValue="바꿀 수 없지만 읽을 수 있어요" />
      </div>
      <div style={stack}>
        <TextArea aria-label="유리" variant="glass" placeholder="유리로 된 필드" />
        <GlassSurface material="thick" elevation="floating" style={{ ...stack, padding: 24, borderRadius: 32 }}>
          <TextArea label="메모" defaultValue={long} maxCount={50} />
        </GlassSurface>
      </div>
    </div>
  );
}
