/**
 * Fixed glass over light, dark, text and pictures that scroll under it. `&only=pills` leaves the two pills of the
 * comparison, `&many=50` puts that many chips on the screen, `&at=<name>` starts at a section.
 */
import { type CSSProperties, type ReactNode, useEffect, useState } from "react";
import { ActionButton } from "../../../src/components/action-button/index.ts";
import { BottomNavigation } from "../../../src/components/bottom-navigation/index.ts";
import { ButtonGroup, ButtonGroupItem } from "../../../src/components/button-group/index.ts";
import { Chip } from "../../../src/components/chip/index.ts";
import { FloatingActionButton } from "../../../src/components/floating-action-button/index.ts";
import { Menu } from "../../../src/components/menu/index.ts";
import { SegmentedControl, SegmentedControlItem } from "../../../src/components/segmented-control/index.ts";
import { TextField } from "../../../src/components/text-field/index.ts";
import { TopNavigation } from "../../../src/components/top-navigation/index.ts";
import { MoreIcon, PlusIcon, SearchIcon } from "../../../src/icons.tsx";

const query = new URLSearchParams(location.search);
const many = Number(query.get("many") ?? 0);
const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const reply = <Icon d="M10 5L3.500 11.500 10 18v-4c5 0 8.500 1 10.500 5 0-7-3.500-10.500-10.500-10.500z" />;
const folder = <Icon d="M3.500 7A1.500 1.500 0 0 1 5 5.500h4l2 2.500h8A1.500 1.500 0 0 1 20.500 9.500V17A1.500 1.500 0 0 1 19 18.500H5A1.500 1.500 0 0 1 3.500 17z" />;
const trash = <Icon d="M5 7h14M10 4h4M7 7l.8 12a1 1 0 0 0 1 1h6.400a1 1 0 0 0 1-1L17 7M10.500 11v5M13.500 11v5" />;
const pen = <Icon d="M4.500 19.500l1-4L16 5a2.120 2.120 0 0 1 3 3L8.500 18.500zM14 7l3 3" />;

const words =
  "물가를 따라 걷다 보면 빛이 잘게 부서지는 자리가 있습니다. 바람이 없는 날에는 하늘이 그대로 내려앉고, 바람이 부는 날에는 나무와 구름이 서로 자리를 바꿉니다. 우리는 그 앞에 오래 앉아 있었습니다. ";

const section = (name: string, style: CSSProperties, children?: ReactNode) => (
  <section key={name} data-part={name} style={{ height: 520, padding: 20, boxSizing: "border-box", overflow: "hidden", ...style }}>
    {children}
  </section>
);
const photo = (name: string): ReactNode => section(name, { padding: 0 }, <img src={`/${name}.webp`} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />);

const parts = [
  section("light", { background: "#fff" }),
  section("text", { background: "#fff", color: "#111", fontSize: 17, lineHeight: 1.55 }, words.repeat(6)),
  section("black", { background: "#000" }),
  photo("mist"),
  photo("dusk"),
  section("dark-text", { background: "#14181d", color: "#e8ecf0", fontSize: 17, lineHeight: 1.55 }, words.repeat(6)),
  section("cover", { background: "center/cover url(/reef-night.webp)" }),
  section("gradient", { background: "linear-gradient(#fdfdfd, #101418)" }),
  photo("leaf"),
];

function Pills() {
  return (
    <>
      <div style={{ position: "fixed", left: 24, bottom: 22 }}>
        <ButtonGroup aria-label="편지">
          <ButtonGroupItem icon={reply} aria-label="답장" />
          <ButtonGroupItem icon={folder} aria-label="보관" />
          <ButtonGroupItem icon={trash} aria-label="삭제" />
        </ButtonGroup>
      </div>
      <div style={{ position: "fixed", right: 24, bottom: 22 }}>
        <ActionButton variant="glass" size="large" aria-label="쓰기" prefixIcon={pen} />
      </div>
    </>
  );
}

function All() {
  const [view, setView] = useState("day");
  return (
    <>
      <div style={{ position: "fixed", insetInline: 0, top: 0, zIndex: 20 }}>
        <TopNavigation.Root title="물가 마을" leading={<TopNavigation.BackButton />} trailing={<TopNavigation.IconButton icon={<MoreIcon />} aria-label="더 보기" />} />
      </div>
      <div style={{ position: "fixed", left: 16, top: 84, display: "grid", gap: 12, justifyItems: "start" }}>
        <SegmentedControl variant="glass" aria-label="보기" value={view} onValueChange={setView}>
          <SegmentedControlItem value="day">하루</SegmentedControlItem>
          <SegmentedControlItem value="week">한 주</SegmentedControlItem>
          <SegmentedControlItem value="month">한 달</SegmentedControlItem>
        </SegmentedControl>
        <div style={{ display: "flex", gap: 8 }}>
          <Chip variant="glass">산책길</Chip>
          <Chip variant="glass">카페</Chip>
          <ActionButton variant="glass">둘러보기</ActionButton>
        </div>
        <TextField variant="glass" aria-label="찾기" placeholder="어디로 갈까요" />
        <Menu.Root>
          <Menu.Trigger render={<ActionButton variant="glass">편집</ActionButton>} />
          <Menu.Content>
            <Menu.Item prefixIcon={pen}>이름 바꾸기</Menu.Item>
            <Menu.Item prefixIcon={folder}>옮기기</Menu.Item>
          </Menu.Content>
        </Menu.Root>
      </div>
      <div style={{ position: "fixed", right: 16, bottom: 100, display: "grid", gap: 12, justifyItems: "end" }}>
        <ButtonGroup aria-label="편지">
          <ButtonGroupItem icon={reply} aria-label="답장" />
          <ButtonGroupItem icon={folder} aria-label="보관" />
          <ButtonGroupItem icon={trash} aria-label="삭제" />
        </ButtonGroup>
        <FloatingActionButton tone="glass" icon={<PlusIcon />} aria-label="추가" />
      </div>
      <BottomNavigation.Root aria-label="주요 화면" defaultValue="home" trailing={<BottomNavigation.IconButton icon={<SearchIcon />} aria-label="검색" />}>
        <BottomNavigation.Item value="home" icon={folder}>
          홈
        </BottomNavigation.Item>
        <BottomNavigation.Item value="chat" icon={reply}>
          대화
        </BottomNavigation.Item>
        <BottomNavigation.Item value="me" icon={pen}>
          나
        </BottomNavigation.Item>
      </BottomNavigation.Root>
    </>
  );
}

export default function Scene() {
  useEffect(() => {
    document.querySelector(`[data-part="${query.get("at")}"]`)?.scrollIntoView();
  }, []);
  return (
    <>
      {parts}
      {many > 0 ? (
        <div style={{ position: "fixed", inset: 8, display: "flex", flexWrap: "wrap", gap: 6, alignContent: "start", pointerEvents: "none" }}>
          {Array.from({ length: many }, (_, i) => (
            <Chip key={i} variant="glass" style={{ pointerEvents: "auto" }}>{`칩 ${i + 1}`}</Chip>
          ))}
        </div>
      ) : query.get("only") === "pills" ? (
        <Pills />
      ) : (
        <All />
      )}
    </>
  );
}
