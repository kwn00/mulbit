import type { CSSProperties, ReactNode } from "react";
import { ActionButton, type ActionButtonProps } from "../../../src/components/action-button/index.ts";
import { Badge } from "../../../src/components/badge/index.ts";
import { ButtonGroup, ButtonGroupItem } from "../../../src/components/button-group/index.ts";
import { Card, CardBody, CardFooter, CardHeader } from "../../../src/components/card/index.ts";
import { Chip, ToggleChip } from "../../../src/components/chip/index.ts";
import { FloatingActionButton } from "../../../src/components/floating-action-button/index.ts";
import { SearchField } from "../../../src/components/search-field/index.ts";
import { TextField } from "../../../src/components/text-field/index.ts";
import { ClearIcon, SearchIcon } from "../../../src/icons.tsx";

/** The same controls on white, black, a chessboard, text and pictures: `&show=buttons|small|fields|card|confirm`. */
const board = "repeating-conic-gradient(#111 0 25%, #eee 0 50%) 0 0/76px 76px";
const grounds: Array<[string, CSSProperties, ReactNode?]> = [
  ["white", { background: "#fff" }],
  ["grey", { background: "#ebebf0" }],
  ["black", { background: "#000" }],
  ["board", { background: board }],
  ["text", { background: "#f4f4f6", color: "#111" }, "강물은 바다로 흐르고 바다는 하늘과 닿는다. 물빛은 하루에도 여러 번 바뀐다. ".repeat(14)],
  ["dawn", { background: "url(/dawn.webp) center/cover" }],
  ["reef", { background: "url(/reef.webp) center/cover" }],
  ["dusk", { background: "url(/dusk.webp) center/cover" }],
];
// Those of glass. The flat ones belong on a page or on a pane, see `confirm`.
const variants: ActionButtonProps["variant"][] = ["brandSolid", "criticalSolid", "neutralSolid", "glass", "clear"];
const names = ["저장하기", "삭제하기", "계속하기", "지도 보기", "사진 보기"];

const Buttons = () => (
  <>
    {variants.map((variant, i) => (
      <ActionButton key={variant} variant={variant}>
        {names[i]}
      </ActionButton>
    ))}
    <ActionButton variant="glass" icon={<SearchIcon />} aria-label="검색" />
    <ActionButton variant="brandSolid" icon={<SearchIcon />} aria-label="검색" />
  </>
);
const Small = () => (
  <>
    <FloatingActionButton icon={<SearchIcon />} label="새 글" />
    <FloatingActionButton tone="glass" icon={<SearchIcon />} aria-label="찾기" />
    <ButtonGroup aria-label="도구">
      <ButtonGroupItem icon={<SearchIcon />} aria-label="찾기" />
      <ButtonGroupItem icon={<ClearIcon />} aria-label="지우기" />
      <ButtonGroupItem icon={<SearchIcon />} aria-label="보기" defaultPressed />
    </ButtonGroup>
    <Chip variant="glass">바다</Chip>
    <ToggleChip variant="glass" defaultPressed>
      강
    </ToggleChip>
    <Chip variant="glass" onRemove={() => {}}>
      호수
    </Chip>
    <Badge variant="glass">새 글</Badge>
    {(["brand", "positive", "warning", "critical"] as const).map((tone) => (
      <Badge key={tone} variant="glass" tone={tone}>
        {tone}
      </Badge>
    ))}
  </>
);
const Fields = () => (
  <div style={{ display: "grid", gap: 10, width: 300 }}>
    <SearchField variant="glass" placeholder="장소, 사람, 글" />
    <SearchField variant="glass" defaultValue="물빛" aria-label="검색" />
    <TextField variant="glass" aria-label="이름" placeholder="이름" />
  </div>
);
const Panel = () => (
  <Card variant="glass" style={{ width: 300 }}>
    <CardHeader title="강릉 바다" description="해가 뜨기 전에 도착해요" trailing={<Badge tone="brand">예약</Badge>} />
    <CardBody>파도가 잔잔한 날이에요.</CardBody>
    <CardFooter>
      <ActionButton size="small">저장하기</ActionButton>
      <ActionButton size="small" variant="neutralWeak">
        나중에
      </ActionButton>
      <ActionButton size="small" variant="criticalSolid">
        삭제
      </ActionButton>
    </CardFooter>
  </Card>
);

const Confirm = () => (
  <div style={{ display: "grid", gap: 12, width: 300 }}>
    <Card variant="glass">
      <CardBody>선택한 영상을 지울까요? 지운 영상은 되돌릴 수 없어요.</CardBody>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <ActionButton variant="neutralWeak">남겨두기</ActionButton>
        <ActionButton variant="criticalSolid">지우기</ActionButton>
      </div>
    </Card>
    <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 8 }}>
      <ActionButton variant="glass" prefixIcon={<SearchIcon />}>
        찾기
      </ActionButton>
      <ActionButton variant="brandSolid">저장하기</ActionButton>
    </div>
    <div style={{ display: "flex", gap: 8 }}>
      <ActionButton variant="brandWeak">보내기</ActionButton>
      <ActionButton variant="criticalWeak">섞기</ActionButton>
    </div>
  </div>
);

export default function Scene() {
  const show = new URLSearchParams(location.search).get("show") ?? "buttons";
  const Shown = { buttons: Buttons, small: Small, fields: Fields, card: Panel, confirm: Confirm }[show] ?? Buttons;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
      {grounds.map(([name, style, text]) => (
        <div key={name} style={{ ...style, position: "relative", minHeight: 170, overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, padding: 8, lineHeight: 1.5 }}>{text}</div>
          <div style={{ position: "relative", display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, padding: 24 }}>
            <Shown />
          </div>
        </div>
      ))}
    </div>
  );
}
