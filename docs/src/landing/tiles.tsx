import { useState } from "react";
import {
  ActionButton,
  Badge,
  BottomNavigation,
  ButtonGroup,
  ButtonGroupItem,
  Dialog,
  GlassSurface,
  QuantityPicker,
  SearchField,
  SegmentedControl,
  SegmentedControlItem,
  Slider,
  snackbar,
  Switch,
} from "mulbit";
import { Bell, Heart, Home, Plus, Search, User } from "../icons.tsx";

const Sound = ({ off }: { off?: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={`M4 9.5v5h3.500L12 19V5L7.500 9.500z${off ? "" : "M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"}`} />
  </svg>
);
const Previous = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M6 6h2.200v12H6zM19 6.500v11L9.500 12z" />
  </svg>
);
const Next = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M15.800 6H18v12h-2.200zM5 6.500v11l9.500-5.500z" />
  </svg>
);
const Pause = ({ playing }: { playing: boolean }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d={playing ? "M7 5.500h3.500v13H7zM13.500 5.500H17v13h-3.500z" : "M8 5l11.500 7L8 19z"} />
  </svg>
);

export function DockTile() {
  const [tab, setTab] = useState("home");
  return (
    <div className="tile-dock">
      <div className="tile-feed" aria-hidden>
        {[74, 52, 88, 60].map((width, i) => (
          <span key={i}>
            <i />
            <b style={{ width: `${width}%` }} />
            <b style={{ width: `${width * 0.6}%` }} />
          </span>
        ))}
      </div>
      <BottomNavigation.Root value={tab} onValueChange={setTab} aria-label="예시 앱" position="static">
        <BottomNavigation.Item value="home" icon={<Home />}>
          홈
        </BottomNavigation.Item>
        <BottomNavigation.Item value="search" icon={<Search />}>
          찾기
        </BottomNavigation.Item>
        <BottomNavigation.Item value="news" icon={<Bell />}>
          소식
        </BottomNavigation.Item>
        <BottomNavigation.Item value="me" icon={<User />}>
          나
        </BottomNavigation.Item>
      </BottomNavigation.Root>
    </div>
  );
}

export function HomeTile() {
  const [light, setLight] = useState(64);
  return (
    <GlassSurface className="tile-home" material="regular" elevation="floating">
      <Switch defaultChecked labelPosition="start" label="거실 조명" description={`밝기 ${light}%`} />
      <Slider label="밝기" hideLabel value={light} onValueChange={setLight} />
      <Switch labelPosition="start" label="공기청정기" description="꺼져 있어요" />
    </GlassSurface>
  );
}

export function PlayerTile() {
  const [playing, setPlaying] = useState(true);
  return (
    <div className="tile-player">
      <div>
        <strong>수면 아래</strong>
        <span>물빛 오케스트라</span>
      </div>
      <div className="tile-player-keys">
        <ActionButton variant="clear" icon={<Previous />} aria-label="이전 곡" />
        <ActionButton variant="clear" size="large" icon={<Pause playing={playing} />} aria-label={playing ? "멈추기" : "재생"} onClick={() => setPlaying(!playing)} />
        <ActionButton variant="clear" icon={<Next />} aria-label="다음 곡" />
      </div>
    </div>
  );
}

export function SearchTile() {
  const [range, setRange] = useState("week");
  return (
    <div className="tile-search">
      <SearchField variant="glass" aria-label="장소" placeholder="어디로 떠날까요?" />
      <SegmentedControl variant="glass" value={range} onValueChange={setRange} aria-label="기간">
        <SegmentedControlItem value="day">하루</SegmentedControlItem>
        <SegmentedControlItem value="week">일주일</SegmentedControlItem>
        <SegmentedControlItem value="month">한 달</SegmentedControlItem>
      </SegmentedControl>
    </div>
  );
}

export function DialogTile() {
  return (
    <div className="tile-dialog">
      <Dialog.Root>
        <Dialog.Trigger render={<ActionButton size="large">예약하기</ActionButton>} />
        <Dialog.Content title="두 명으로 예약할까요?" description="12월 31일 오후 7시, 창가 자리예요.">
          <Dialog.Body>
            <QuantityPicker label="인원" defaultValue={2} min={1} max={8} />
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close render={<ActionButton variant="neutralWeak">돌아가기</ActionButton>} />
            <Dialog.Close render={<ActionButton onClick={() => snackbar.success("예약했어요")}>예약하기</ActionButton>} />
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
      <ActionButton variant="glass" size="large" onClick={() => snackbar("저장한 곳에 담았어요")}>
        담아두기
      </ActionButton>
    </div>
  );
}

export function ToolsTile() {
  return (
    <div className="tile-tools">
      <ButtonGroup aria-label="편집">
        <ButtonGroupItem icon={<Plus />} aria-label="추가" />
        <ButtonGroupItem icon={<Heart />} aria-label="좋아요" />
        <ButtonGroupItem icon={<Sound />} aria-label="소리" />
      </ButtonGroup>
      <Badge variant="glass">새로 나왔어요</Badge>
    </div>
  );
}
