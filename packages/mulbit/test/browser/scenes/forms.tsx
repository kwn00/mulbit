import { type ReactElement, type ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ActionButton } from "../../../src/components/action-button/index.ts";
import { Badge } from "../../../src/components/badge/index.ts";
import { Calendar } from "../../../src/components/calendar/index.ts";
import { Checkbox, CheckboxGroup } from "../../../src/components/checkbox/index.ts";
import { Chip, ChipGroup, ChipGroupItem, ToggleChip } from "../../../src/components/chip/index.ts";
import { ComboboxField } from "../../../src/components/combobox/index.ts";
import { DateField } from "../../../src/components/date-field/index.ts";
import { FloatingActionButton } from "../../../src/components/floating-action-button/index.ts";
import { Pagination } from "../../../src/components/pagination/index.ts";
import { ProgressBar } from "../../../src/components/progress-bar/index.ts";
import { QuantityPicker } from "../../../src/components/quantity-picker/index.ts";
import { RadioGroup, RadioGroupItem } from "../../../src/components/radio-group/index.ts";
import { SearchField } from "../../../src/components/search-field/index.ts";
import { SegmentedControl, SegmentedControlItem } from "../../../src/components/segmented-control/index.ts";
import { SelectField } from "../../../src/components/select/index.ts";
import { Slider } from "../../../src/components/slider/index.ts";
import { Switch } from "../../../src/components/switch/index.ts";
import { TextArea } from "../../../src/components/text-area/index.ts";
import { TextField } from "../../../src/components/text-field/index.ts";
import { ToggleButton } from "../../../src/components/toggle-button/index.ts";

const cities = [{ value: "a", label: "서귀포" }, { value: "b", label: "강릉" }];

function Choices() {
  return (
    <>
      <Switch label="메일로 받기" name="mail" defaultChecked />
      <Checkbox label="창가 자리" name="window" defaultChecked />
      <Checkbox label="유모차" name="stroller" />
      <CheckboxGroup label="준비물" name="things" defaultValue={["towel"]}>
        <Checkbox value="towel" label="수건" />
        <Checkbox value="cream" label="선크림" />
      </CheckboxGroup>
      <RadioGroup label="방" name="room" defaultValue="sea">
        <RadioGroupItem value="sea" label="바다" />
        <RadioGroupItem value="garden" label="정원" />
      </RadioGroup>
      <SegmentedControl aria-label="기간" name="term" defaultValue="week">
        <SegmentedControlItem value="week">주간</SegmentedControlItem>
        <SegmentedControlItem value="month">월간</SegmentedControlItem>
      </SegmentedControl>
      <ChipGroup aria-label="요일" name="day" defaultValue="sat">
        <ChipGroupItem value="sat">토요일</ChipGroupItem>
        <ChipGroupItem value="sun">일요일</ChipGroupItem>
      </ChipGroup>
      <div style={{ display: "flex", gap: 8 }}>
        <ToggleChip defaultPressed>조용한 방</ToggleChip>
        <ToggleButton defaultPressed>알림</ToggleButton>
      </div>
      <QuantityPicker label="인원" name="people" min={1} max={20} defaultValue={2} />
      <Slider label="예산" name="budget" defaultValue={40} />
    </>
  );
}

/** Locked while it is being sent. */
function Form() {
  const [locked, setLocked] = useState(true);
  return (
    <form id="form" style={{ display: "grid", gap: 20 }}>
      <fieldset disabled={locked} style={{ display: "grid", gap: 20, minWidth: 0, margin: 0, padding: 0, border: 0 }}>
        <Choices />
      </fieldset>
      <ActionButton type="button" id="lock" variant="neutralWeak" onClick={() => setLocked(!locked)}>
        {locked ? "보내는 중" : "고치는 중"}
      </ActionButton>
    </form>
  );
}

type Named = (ref: (node: HTMLElement | null) => void, told: () => void) => ReactElement;
/** What the browser turns off by itself in a fieldset. */
const natives: Record<string, Named> = {
  text: (ref) => <TextField label="메일" ref={ref} />,
  area: (ref) => <TextArea label="글" minRows={1} ref={ref} />,
  search: (ref) => <SearchField label="찾기" ref={ref} />,
  select: (ref) => <SelectField label="도시" options={cities} ref={ref} />,
  combobox: (ref) => <ComboboxField label="역" options={cities} ref={ref} />,
  date: (ref) => <DateField label="날짜" ref={ref} />,
  quantity: (ref) => <QuantityPicker label="인원" ref={ref} />,
  action: (ref, told) => <ActionButton ref={ref} onClick={told}>취소</ActionButton>,
  floating: (ref, told) => <FloatingActionButton icon={null} label="쓰기" ref={ref} onClick={told} />,
  chip: (ref, told) => <Chip ref={ref} onClick={told}>추천</Chip>,
  "chip that stays on": (ref, told) => <ToggleChip ref={ref} onPressedChange={told}>조용한 방</ToggleChip>,
  toggle: (ref, told) => <ToggleButton ref={ref} onPressedChange={told}>알림</ToggleButton>,
};
/** What a page does after it could not save: it unlocks the form, and gives the focus to what is wrong. */
function Unlock() {
  const [locked, setLocked] = useState(true);
  const [failed, setFailed] = useState({ name: "" });
  const nodes = useRef<Record<string, HTMLElement | null>>({}).current;
  useEffect(() => nodes[failed.name]?.focus(), [failed, nodes]);
  const page = {
    nodes,
    presses: 0,
    lock: () => flushSync(() => setLocked(true)),
    unlock: {
      effect(name: string) {
        setLocked(false);
        setFailed({ name });
      },
      flushSync(name: string) {
        flushSync(() => setLocked(false));
        nodes[name]?.focus();
      },
      timer(name: string) {
        flushSync(() => setLocked(false));
        setTimeout(() => nodes[name]?.focus());
      },
    },
  };
  useEffect(() => void Object.assign(window, { page }), []);
  const told = () => void (window as unknown as { page: typeof page }).page.presses++;
  return (
    <fieldset disabled={locked} style={{ display: "grid", gap: 8, minWidth: 0, margin: 0, padding: 0, border: 0 }}>
      {Object.entries(natives).map(([name, draw]) => (
        <div key={name}>{draw((node) => void (nodes[name] = node), told)}</div>
      ))}
    </fieldset>
  );
}

const affixes = (
  <>
    <TextField label="블로그" prefix="https://" suffix=".example.com" defaultValue="yunseul" />
    <TextField label="메일" suffix="@example.com" defaultValue="yunseul" clearable />
    <TextField label="가격" size="medium" prefix="₩" suffix="원" defaultValue="128000" clearable />
    <TextField label="이름" shape="pill" suffix=".example.com" defaultValue="yunseul" />
    <TextField label="인증 번호" size="medium" suffix={<ActionButton size="xsmall" variant="neutralWeak">다시 받기</ActionButton>} defaultValue="123456" />
    <TextField label="비밀번호" suffix={<button type="button" style={{ width: 44, height: 44, padding: 0 }}>보기</button>} defaultValue="yunseul" />
    <TextField label="길이" suffix="cm" classNames={{ suffix: "full" }} defaultValue="120" />
    <TextField label="문자로 받은 수" suffix={<><Badge>2:59</Badge> 남음</>} defaultValue="1234" />
  </>
);
/** A field that is lower than ours, and one in a column as narrow as what is in it. */
const squeezed = (
  <>
    <style>{".low { height: 40px }"}</style>
    <TextField label="낮은 칸" classNames={{ root: "low" }} suffix="원" defaultValue="1,000" />
    <div style={{ display: "grid", gridTemplateColumns: "min-content 1fr", gap: 8 }}>
      <TextField label="값" prefix="USD" suffix="/ month" defaultValue="12" />
      <TextField label="이름" defaultValue="윤슬" />
    </div>
  </>
);

const lists = [["전체", "읽지 않음", "중요", "보관"], ["전체", "진행 중", "완료", "취소", "환불"], ["하루", "일주일", "한 달", "석 달", "일 년"], ["All", "Unread", "Starred", "Archived"]];
const names = (
  <>
    {lists.map((words) => (
      <SegmentedControl key={words.join()} className="names" fullWidth aria-label="보기" defaultValue={words[0]!}>
        {words.map((word) => (
          <SegmentedControlItem key={word} value={word}>
            {word}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    ))}
    <SegmentedControl id="glass" variant="glass" aria-label="보기" defaultValue="all">
      <SegmentedControlItem value="all">전체</SegmentedControlItem>
      <SegmentedControlItem value="new">새로운</SegmentedControlItem>
      <SegmentedControlItem value="old" disabled>
        지난
      </SegmentedControlItem>
    </SegmentedControl>
  </>
);

/** A page that never scrolls itself, only the part between its bars does. */
const App = ({ children }: { children: ReactNode }) => (
  <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
    <header style={{ padding: 16 }}>폼</header>
    <main style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: 16 }}>
      <p style={{ height: 1200 }}>위에 있는 글</p>
      {children}
    </main>
  </div>
);
const hidden: Record<string, ReactNode> = {
  select: <SelectField label="도시" name="city" options={cities} />,
  date: <DateField label="날짜" name="date" />,
  calendar: <Calendar aria-label="날짜" name="day" />,
  quantity: <QuantityPicker label="인원" name="people" />,
  chips: <ChipGroup aria-label="도시" name="city" defaultValue="a"><ChipGroupItem value="a">서귀포</ChipGroupItem></ChipGroup>,
  label: <TextField label="이름" hideLabel />,
  count: <TextField label="이름" maxCount={10} />,
  slider: <Slider label="예산" name="budget" hideLabel />,
  checkbox: <Checkbox aria-label="동의" name="agree" />,
  switch: <Switch aria-label="메일" name="mail" />,
};

const slid = (
  <>
    <Slider label="소리" defaultValue={30} />
    <p>여섯 시에 물이 들어와요. 그 전에 모래를 따라 걸으면 물이 도는 소리가 들려요.</p>
  </>
);

/** `show` is a part of it, and `hold` what stands at the end of an app that scrolls by itself. */
export default function Scene() {
  const query = new URLSearchParams(location.search);
  const show = query.get("show") ?? "form";
  if (show === "hold") return <App>{hidden[query.get("hold")!]}</App>;
  const parts: Record<string, ReactNode> = {
    form: <Form />,
    unlock: <Unlock />,
    affixes,
    squeezed,
    names,
    slid,
    chosen: (
      <>
        <Choices />
        <ProgressBar label="준비" value={60} />
        <Pagination count={5} defaultPage={2} />
      </>
    ),
  };
  return (
    <div style={{ padding: 16 }}>
      <div style={{ padding: 20, borderRadius: 28, display: "grid", gap: 20, gridTemplateColumns: "minmax(0, 1fr)", justifyItems: "stretch", maxWidth: 440, background: "var(--mulbit-color-bg-layer-default)" }}>{parts[show]}</div>
    </div>
  );
}
