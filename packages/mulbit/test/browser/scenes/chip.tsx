import { useState } from "react";
import { Chip, ChipGroup, ChipGroupItem, ToggleChip } from "../../../src/components/chip/index.ts";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { ChevronDownIcon, PlusIcon, SearchIcon } from "../../../src/icons.tsx";

const row = { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" } as const;
const cities = ["서울", "부산", "대구"];

function Removable({ variant, size }: { variant?: "filled" | "glass"; size?: "small" | "medium" }) {
  const [left, setLeft] = useState(cities);
  return (
    <div style={row} data-row={`removable-${variant}-${size}`}>
      {left.map((city) => (
        <Chip key={city} variant={variant} size={size} onRemove={() => setLeft(left.filter((each) => each !== city))}>
          {city}
        </Chip>
      ))}
      <Chip variant={variant} size={size} prefixIcon={<SearchIcon />} onClick={() => {}} onRemove={() => {}}>
        서촌 외 3곳
      </Chip>
    </div>
  );
}

export default function Scene() {
  return (
    <div style={{ padding: 20, display: "grid", gap: 16, maxWidth: 640, boxSizing: "border-box" }}>
      {(["filled", "glass"] as const).map((variant) =>
        (["medium", "small"] as const).map((size) => (
          <div key={variant + size} style={{ display: "grid", gap: 8 }}>
            <div style={row} data-row={`${variant}-${size}`}>
              <Chip variant={variant} size={size}>
                추천 여행지
              </Chip>
              <Chip variant={variant} size={size} prefixIcon={<PlusIcon />}>
                태그 추가
              </Chip>
              <Chip variant={variant} size={size} suffixIcon={<ChevronDownIcon />}>
                정렬
              </Chip>
              <ToggleChip variant={variant} size={size}>
                무료
              </ToggleChip>
              <ToggleChip variant={variant} size={size} defaultPressed>
                예약 가능
              </ToggleChip>
              <Chip variant={variant} size={size} disabled>
                사용 불가
              </Chip>
              <ToggleChip variant={variant} size={size} disabled defaultPressed>
                사용 불가
              </ToggleChip>
            </div>
            <Removable variant={variant} size={size} />
          </div>
        )),
      )}
      <ChipGroup aria-label="기간" defaultValue="all" variant="glass">
        <ChipGroupItem value="all">전체</ChipGroupItem>
        <ChipGroupItem value="day">오늘</ChipGroupItem>
        <ChipGroupItem value="week">이번 주</ChipGroupItem>
        <ChipGroupItem value="month" disabled>
          이번 달
        </ChipGroupItem>
      </ChipGroup>
      <ChipGroup aria-label="편의 시설" multiple defaultValue={["wifi", "pet"]}>
        {["주차", "wifi", "pet", "야외 좌석", "예약 가능", "단체석", "콘센트가 많은 자리"].map((value) => (
          <ChipGroupItem key={value} value={value}>
            {{ wifi: "와이파이", pet: "반려동물 동반" }[value] ?? value}
          </ChipGroupItem>
        ))}
      </ChipGroup>
      <div style={{ width: 280 }}>
        <ChipGroup aria-label="분위기" overflow="scroll" variant="glass" defaultValue="조용한">
          {["조용한", "햇살 좋은", "바다가 보이는", "오래된", "새로 생긴"].map((value) => (
            <ChipGroupItem key={value} value={value}>
              {value}
            </ChipGroupItem>
          ))}
        </ChipGroup>
      </div>
      <GlassSurface material="regular" elevation="floating" style={{ padding: 16, ...row }}>
        <Chip>추천 여행지</Chip>
        <ToggleChip defaultPressed>예약 가능</ToggleChip>
        <Chip onRemove={() => {}}>서울</Chip>
        <Chip variant="glass">유리 속 유리</Chip>
        <ToggleChip variant="glass" defaultPressed>
          유리 속 유리
        </ToggleChip>
        <Chip disabled>사용 불가</Chip>
        <ToggleChip disabled defaultPressed>
          사용 불가
        </ToggleChip>
      </GlassSurface>
    </div>
  );
}
