import { useEffect, useState } from "react";
import { Combobox, ComboboxField } from "../../../src/components/combobox/index.ts";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { SelectField } from "../../../src/components/select/index.ts";
import { TextField } from "../../../src/components/text-field/index.ts";

const Pin = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
    <path d="M12 21c4.500-4.300 6.800-7.700 6.800-10.700A6.800 6.800 0 0 0 5.200 10.300C5.200 13.300 7.500 16.700 12 21zM12 12.500a2.300 2.300 0 1 0 0-4.600 2.300 2.300 0 0 0 0 4.600z" />
  </svg>
);
const names = "서울 부산 대구 인천 광주 대전 울산 세종 수원 춘천 강릉 속초 청주 천안 전주 군산 목포 여수 포항 경주 안동 창원 통영 거제 제주 서귀포".split(" ");
const cities = names.map((label) => ({ value: label, label }));
const airports = [
  { value: "ICN", label: "인천국제공항", keywords: ["Incheon", "ICN"], description: "ICN", group: "대한민국" },
  { value: "CJU", label: "제주국제공항", keywords: ["Jeju", "CJU"], description: "CJU", group: "대한민국" },
  { value: "PUS", label: "김해국제공항", keywords: ["Gimhae", "Busan", "부산", "PUS"], description: "PUS, 부산", group: "대한민국" },
  { value: "HND", label: "하네다공항", keywords: ["Haneda", "Tokyo", "도쿄"], description: "HND, 도쿄", group: "일본" },
  { value: "KIX", label: "간사이국제공항", keywords: ["Kansai", "Osaka", "오사카"], description: "KIX, 오사카", group: "일본", disabled: true },
];
const card = { display: "grid", gap: 20, padding: 24, borderRadius: 32, background: "var(--mulbit-color-bg-layer-default)" } as const;

/** As from a server: it is asked with every key, and answers a little later. */
function Server() {
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<typeof cities>([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!query) return setFound([]);
    setLoading(true);
    const timer = setTimeout(() => {
      setFound(cities.filter(({ label }) => label.includes(query)));
      setLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [query]);
  return <ComboboxField label="서버에서 찾기" options={found} filter={null} loading={loading} onQueryChange={setQuery} empty={query ? undefined : "두 글자만 적어도 찾아드려요"} data-testid="server" />;
}

export default function Scene() {
  return (
    <div style={{ padding: 24, display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", alignItems: "start" }}>
      <div style={card}>
        <TextField label="이름" defaultValue="물빛" />
        <ComboboxField label="도시" options={cities} placeholder="도시 검색" data-testid="city" />
        <ComboboxField label="공항" options={airports} defaultValue="CJU" clearable description="영어 이름으로도 찾을 수 있어요" data-testid="airport" />
        <ComboboxField label="가고 싶은 곳" multiple options={cities} defaultValue={["제주", "강릉"]} placeholder="여러 곳을 골라주세요" data-testid="many" />
        <ComboboxField label="좋아하는 도시" options={cities} placeholder="도시 검색" errorMessage="도시를 골라주세요" required />
      </div>
      <div style={card}>
        <SelectField label="지역" size="medium" options={cities} placeholder="지역 선택" prefixIcon={<Pin />} />
        <ComboboxField label="도시" size="medium" options={cities} placeholder="도시 검색" prefixIcon={<Pin />} />
        <ComboboxField label="여러 도시" size="medium" multiple options={cities} defaultValue={["서울", "부산", "서귀포", "통영", "거제"]} clearable />
        <ComboboxField label="사용할 수 없음" options={cities} defaultValue="서울" disabled prefixIcon={<Pin />} />
        <ComboboxField label="읽기만" options={cities} defaultValue="서울" readOnly />
        <ComboboxField label="읽기만, 여럿" multiple options={cities} defaultValue={["서울", "부산"]} readOnly />
        <Server />
      </div>
      <div style={{ display: "grid", gap: 20 }}>
        <ComboboxField aria-label="도시" variant="glass" options={cities} placeholder="도시 검색" prefixIcon={<Pin />} data-testid="glass" />
        <ComboboxField aria-label="도시" variant="glass" multiple options={cities} defaultValue={["제주", "강릉"]} clearable />
        <GlassSurface material="thick" elevation="floating" style={{ display: "grid", gap: 20, padding: 24, borderRadius: 32 }}>
          <ComboboxField label="도시" options={cities} placeholder="도시 검색" prefixIcon={<Pin />} description="배송받을 곳이에요" />
          <ComboboxField label="여러 도시" multiple options={cities} defaultValue={["제주"]} />
        </GlassSurface>
        <div style={card}>
          <Combobox.Root items={airports} defaultValue="ICN">
            <Combobox.Input aria-label="공항" data-testid="parts" />
            <Combobox.Content<(typeof airports)[number]> empty="그런 공항은 없어요">
              {(airport) => (
                <Combobox.Item key={airport.value} value={airport.value} prefixIcon={<Pin />}>
                  {airport.label}
                </Combobox.Item>
              )}
            </Combobox.Content>
          </Combobox.Root>
        </div>
      </div>
    </div>
  );
}
