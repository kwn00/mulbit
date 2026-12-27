import type { ReactNode } from "react";
import { Checkbox, CheckboxGroup } from "../../../src/components/checkbox/index.ts";
import { GlassSurface } from "../../../src/components/glass-surface/glass-surface.tsx";

export const card = { background: "var(--mulbit-color-bg-layer-default)", borderRadius: 24, padding: 24, display: "grid", gap: 20, alignContent: "start", justifyItems: "start" } as const;
export const Columns = ({ children }: { children: ReactNode }) => (
  <div style={{ padding: 24, display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 270px), 1fr))", alignItems: "start" }}>{children}</div>
);

export default function Scene() {
  return (
    <Columns>
      <div style={card}>
        <CheckboxGroup label="받고 싶은 소식" description="언제든 바꿀 수 있어요" defaultValue={["event"]}>
          <Checkbox value="notice" label="공지" description="서비스가 바뀌기 전에 알려드려요" />
          <Checkbox value="event" label="이벤트" />
          <Checkbox value="night" label="밤 9시 이후에도 받기" disabled />
        </CheckboxGroup>
        <CheckboxGroup label="약관" errorMessage="필수 약관에 동의해 주세요" allValues={["terms", "privacy", "ads"]} defaultValue={["terms"]} required>
          <Checkbox parent label="모두 동의" size="large" />
          <Checkbox value="terms" label={<>서비스 이용약관 <a href="#terms">보기</a></>} />
          <Checkbox value="privacy" label="개인정보를 모으고 쓰는 데 동의해요. 모은 정보는 탈퇴하면 바로 지워요" />
          <Checkbox value="ads" label="광고 받기" />
        </CheckboxGroup>
      </div>
      <GlassSurface material="regular" elevation="floating" style={{ ...card, background: undefined }}>
        <div style={{ display: "flex", gap: 16 }}>
          <Checkbox aria-label="끔" />
          <Checkbox aria-label="켬" defaultChecked />
          <Checkbox aria-label="일부" indeterminate />
          <Checkbox aria-label="검정" tone="neutral" defaultChecked />
          <Checkbox aria-label="검정 일부" tone="neutral" indeterminate />
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          <Checkbox aria-label="끔" size="large" />
          <Checkbox aria-label="켬" size="large" defaultChecked />
          <Checkbox aria-label="일부" size="large" indeterminate />
          <Checkbox aria-label="검정" size="large" tone="neutral" defaultChecked />
          <Checkbox aria-label="검정 일부" size="large" tone="neutral" indeterminate />
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          <Checkbox aria-label="끔" disabled />
          <Checkbox aria-label="켬" disabled defaultChecked />
          <Checkbox aria-label="일부" disabled indeterminate />
          <Checkbox aria-label="검정" tone="neutral" disabled defaultChecked />
        </div>
        <Checkbox label="유리 위의 체크박스" description="뒤에 무엇이 있든 읽을 수 있어요" defaultChecked />
        <Checkbox size="large" label="큰 체크박스" description="중요한 동의 하나에 써요" />
        <Checkbox label="고칠 수 없음" readOnly defaultChecked />
      </GlassSurface>
      <div style={card}>
        <CheckboxGroup label="요일" orientation="horizontal" defaultValue={["mon", "wed"]} tone="neutral">
          {[["mon", "월"], ["tue", "화"], ["wed", "수"], ["thu", "목"], ["fri", "금"], ["sat", "토"], ["sun", "일"]].map(([value, label]) => (
            <Checkbox key={value} value={value} label={label} />
          ))}
        </CheckboxGroup>
        <CheckboxGroup label="사용할 수 없음" disabled defaultValue={["a"]}>
          <Checkbox value="a" label="골라져 있음" description="설명도 함께 흐려져요" />
          <Checkbox value="b" label="골라져 있지 않음" />
        </CheckboxGroup>
      </div>
    </Columns>
  );
}
