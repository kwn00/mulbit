import type { ReactNode } from "react";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { TextField } from "../../../src/components/text-field/index.ts";

const Mail = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
    <path d="M3.5 7.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2zM4 7.500l8 5.500 8-5.500" />
  </svg>
);
const stack = { display: "grid", gap: 20, alignContent: "start" } as const;
export const Card = ({ children }: { children: ReactNode }) => (
  <div style={{ ...stack, padding: 24, borderRadius: 32, background: "var(--mulbit-color-bg-layer-default)" }}>{children}</div>
);

export default function Scene() {
  return (
    <div style={{ padding: 24, display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", alignItems: "start" }}>
      <Card>
        <TextField label="이름" placeholder="실명을 적어주세요" required />
        <TextField label="소개" indicator="선택" description="프로필에 보여요" defaultValue="물빛" maxCount={20} />
        <TextField label="전화번호" errorMessage="숫자만 적어주세요" defaultValue="공일공" clearable />
        <TextField label="별명" defaultValue="아주 긴 별명을 쓰는 사람" maxCount={10} />
        <TextField label="사용할 수 없음" disabled defaultValue="바꿀 수 없어요" prefixIcon={<Mail />} />
        <TextField label="읽기만" readOnly defaultValue="2027년 1월 3일" clearable />
      </Card>
      <Card>
        <TextField label="메일" type="email" prefixIcon={<Mail />} placeholder="name@example.com" defaultValue="mul@bit.dev" clearable />
        <TextField label="주소" prefix="https://" suffix=".mulbit.dev" placeholder="my-site" />
        <TextField label="가격" suffix="원" inputMode="numeric" defaultValue="12,000" size="medium" clearable />
        <TextField label="작은 필드" size="medium" prefixIcon={<Mail />} placeholder="내용" />
        <TextField label="동그란 필드" size="medium" shape="pill" prefixIcon={<Mail />} defaultValue="mul@bit.dev" clearable />
        <TextField label="동그란 필드" shape="pill" prefixIcon={<Mail />} defaultValue="mul@bit.dev" clearable />
      </Card>
      <div style={stack}>
        <TextField aria-label="유리" variant="glass" prefixIcon={<Mail />} placeholder="유리로 된 필드" />
        <TextField aria-label="유리" variant="glass" size="medium" shape="pill" prefixIcon={<Mail />} defaultValue="물빛" clearable />
        <TextField aria-label="유리" variant="glass" disabled prefixIcon={<Mail />} defaultValue="사용할 수 없음" />
        <GlassSurface material="thick" elevation="floating" style={{ ...stack, padding: 24, borderRadius: 32 }}>
          <TextField label="제목" placeholder="제목을 적어주세요" required prefixIcon={<Mail />} />
          <TextField label="설명" indicator="선택" description="목록에 함께 보여요" defaultValue="물빛" maxCount={20} clearable />
          <TextField label="전화번호" errorMessage="숫자만 적어주세요" defaultValue="공일공" />
        </GlassSurface>
      </div>
    </div>
  );
}
