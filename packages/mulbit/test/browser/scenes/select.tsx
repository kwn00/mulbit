import { useState } from "react";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { Select, SelectField } from "../../../src/components/select/index.ts";
import { TextField } from "../../../src/components/text-field/index.ts";

const Pin = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
    <path d="M12 21c4.500-4.300 6.800-7.700 6.800-10.700A6.800 6.800 0 0 0 5.200 10.300C5.200 13.300 7.500 16.700 12 21zM12 12.500a2.300 2.300 0 1 0 0-4.600 2.300 2.300 0 0 0 0 4.600z" />
  </svg>
);
const cities = [
  { value: "seoul", label: "서울" },
  { value: "busan", label: "부산" },
  { value: "jeju", label: "제주" },
  { value: "ulleung", label: "울릉도", disabled: true },
  { value: "gangneung", label: "강릉" },
];
const plans = [
  { value: "", label: "반복 안 함" },
  { value: "daily", label: "매일", description: "주말과 공휴일에도 알려드려요", group: "자주" },
  { value: "weekly", label: "매주 월요일", description: "한 주가 시작될 때 알려드려요", group: "자주" },
  { value: "monthly", label: "매달 마지막 날", group: "가끔" },
  { value: "yearly", label: "해마다 같은 날에, 윤년에는 2월 28일에 알려드려요", group: "가끔" },
];
const years = Array.from({ length: 40 }, (_, index) => ({ value: String(2026 - index), label: `${2026 - index}년` }));
const card = { display: "grid", gap: 20, padding: 24, borderRadius: 32, background: "var(--mulbit-color-bg-layer-default)" } as const;

export default function Scene() {
  const [city, setCity] = useState("busan");
  return (
    <div style={{ padding: 24, display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", alignItems: "start" }}>
      <div style={card}>
        <TextField label="이름" defaultValue="물빛" />
        <SelectField label="지역" options={cities} value={city} onValueChange={setCity} data-testid="city" />
        <SelectField label="반복" options={plans} defaultValue="daily" description="나중에 바꿀 수 있어요" data-testid="plan" />
        <SelectField label="태어난 해" options={years} placeholder="연도 선택" defaultValue="1994" data-testid="year" />
        <SelectField label="좋아하는 도시" options={cities} placeholder="도시 선택" errorMessage="도시를 골라주세요" required />
      </div>
      <div style={card}>
        <SelectField label="지역" size="medium" options={cities} defaultValue="jeju" prefixIcon={<Pin />} />
        <SelectField label="지역" size="medium" options={cities} placeholder="지역 선택" prefixIcon={<Pin />} />
        <SelectField label="사용할 수 없음" options={cities} defaultValue="seoul" disabled prefixIcon={<Pin />} />
        <SelectField label="읽기만" options={cities} defaultValue="seoul" readOnly />
        <SelectField label="보기가 없음" options={[]} placeholder="선택" data-testid="empty" />
        <SelectField label="긴 이름" options={plans} defaultValue="yearly" />
      </div>
      <div style={{ display: "grid", gap: 20 }}>
        <SelectField aria-label="지역" variant="glass" options={cities} placeholder="지역 선택" prefixIcon={<Pin />} data-testid="glass" />
        <div style={{ width: 130 }}>
          <Select.Root items={cities} defaultValue="seoul">
            <Select.Trigger variant="glass" size="medium" aria-label="지역" data-testid="narrow" />
            <Select.Content>
              <Select.Group label="큰 도시">
                <Select.Item value="seoul" prefixIcon={<Pin />}>서울</Select.Item>
                <Select.Item value="busan" prefixIcon={<Pin />} description="바다가 있어요">부산</Select.Item>
              </Select.Group>
            </Select.Content>
          </Select.Root>
        </div>
        <SelectField aria-label="지역" variant="glass" options={cities} defaultValue="seoul" disabled />
        <GlassSurface material="thick" elevation="floating" style={{ display: "grid", gap: 20, padding: 24, borderRadius: 32 }}>
          <SelectField label="지역" options={cities} placeholder="지역 선택" prefixIcon={<Pin />} description="배송받을 곳이에요" />
          <SelectField label="지역" options={cities} defaultValue="seoul" errorMessage="다시 골라주세요" />
        </GlassSurface>
      </div>
    </div>
  );
}
