import { ActionButton } from "../../../src/components/action-button/index.ts";
import { AlertDialog } from "../../../src/components/alert-dialog/index.ts";
import { BottomSheet } from "../../../src/components/bottom-sheet/index.ts";
import { SegmentedControl, SegmentedControlItem } from "../../../src/components/segmented-control/index.ts";
import { Slider } from "../../../src/components/slider/index.ts";
import { Switch } from "../../../src/components/switch/index.ts";
import { Tabs } from "../../../src/components/tabs/index.ts";
import { TextField } from "../../../src/components/text-field/index.ts";

/** `&open=snap` opens one of them at once, and `&points=0.5,0.9` says at which heights that one rests. */
const query = new URLSearchParams(location.search);
const first = query.get("open") ?? "list";
const points = (query.get("points") ?? "0.5,1").split(",").map(Number);
const opener = (label: string) => <BottomSheet.Trigger render={<ActionButton variant="glass">{label}</ActionButton>} />;
const places = ["물안개 전망대", "초록 온실", "모래톱 산책로", "바람 언덕", "작은 등대", "갈대 습지", "돌다리 옛길", "별 보는 마당", "은빛 갯벌", "솔숲 쉼터", "달맞이 정자", "노을 부두"];

function Places({ count = places.length }: { count?: number }) {
  return (
    <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gap: 8 }}>
      {places.slice(0, count).map((place, index) => (
        <li
          key={place}
          style={{ padding: "14px 16px", borderRadius: 16, background: "var(--mulbit-color-bg-on-glass-raised)", display: "flex", justifyContent: "space-between" }}
        >
          <span>{place}</span>
          <span style={{ color: "var(--mulbit-color-fg-on-glass-muted)" }}>{(index + 1) * 0.4 + 1 > 4 ? "4km" : `${((index + 1) * 0.4).toFixed(1)}km`}</span>
        </li>
      ))}
    </ul>
  );
}

export default function Scene() {
  return (
    <div style={{ padding: 24, display: "flex", gap: 12, flexWrap: "wrap" }}>
      <BottomSheet.Root defaultOpen={first === "list"}>
        {opener("목록")}
        <BottomSheet.Content title="가까운 곳" description="걸어서 갈 수 있는 곳만 모았어요.">
          <BottomSheet.Body>
            <Places count={3} />
          </BottomSheet.Body>
          <BottomSheet.Footer>
            <BottomSheet.Close render={<ActionButton size="large" variant="neutralWeak">닫기</ActionButton>} />
            <BottomSheet.Close render={<ActionButton size="large">지도 보기</ActionButton>} />
          </BottomSheet.Footer>
        </BottomSheet.Content>
      </BottomSheet.Root>
      <BottomSheet.Root defaultOpen={first === "long"}>
        {opener("긴 목록")}
        <BottomSheet.Content title="가까운 곳">
          <BottomSheet.Body>
            <Places />
          </BottomSheet.Body>
        </BottomSheet.Content>
      </BottomSheet.Root>
      <BottomSheet.Root defaultOpen={first === "snap"} snapPoints={points}>
        {opener("두 높이")}
        <BottomSheet.Content title="가까운 곳" description="위로 끌면 더 많이 보여요.">
          <BottomSheet.Body>
            <Places />
          </BottomSheet.Body>
          <BottomSheet.Footer>
            <BottomSheet.Close render={<ActionButton size="large">지도에서 보기</ActionButton>} />
          </BottomSheet.Footer>
        </BottomSheet.Content>
      </BottomSheet.Root>
      <BottomSheet.Root defaultOpen={first === "form"}>
        {opener("입력")}
        <BottomSheet.Content title="메모 남기기" description="나에게만 보여요.">
          <BottomSheet.Body>
            <TextField label="메모" placeholder="기억하고 싶은 것을 적어주세요" />
          </BottomSheet.Body>
          <BottomSheet.Footer>
            <AlertDialog.Root>
              <AlertDialog.Trigger render={<ActionButton size="large" variant="neutralWeak">지우기</ActionButton>} />
              <AlertDialog.Content title="메모를 지울까요?" description="되돌릴 수 없어요.">
                <AlertDialog.Cancel />
                <AlertDialog.Action tone="critical">지우기</AlertDialog.Action>
              </AlertDialog.Content>
            </AlertDialog.Root>
            <BottomSheet.Close render={<ActionButton size="large">저장</ActionButton>} />
          </BottomSheet.Footer>
        </BottomSheet.Content>
      </BottomSheet.Root>
      <BottomSheet.Root defaultOpen={first === "controls"}>
        {opener("소리")}
        <BottomSheet.Content title="소리">
          <BottomSheet.Body>
            <div style={{ display: "grid", gap: 24 }}>
              <Slider label="크기" defaultValue={30} showValue />
              <Switch label="빗소리 섞기" />
              <SegmentedControl aria-label="음색" defaultValue="a">
                <SegmentedControlItem value="a">맑게</SegmentedControlItem>
                <SegmentedControlItem value="b">깊게</SegmentedControlItem>
                <SegmentedControlItem value="c">고르게</SegmentedControlItem>
              </SegmentedControl>
              <Tabs.Root defaultValue="a">
                <Tabs.List variant="pill" aria-label="들을 곳">
                  <Tabs.Trigger value="a">거실</Tabs.Trigger>
                  <Tabs.Trigger value="b">침실</Tabs.Trigger>
                  <Tabs.Trigger value="c">부엌</Tabs.Trigger>
                </Tabs.List>
              </Tabs.Root>
            </div>
          </BottomSheet.Body>
        </BottomSheet.Content>
      </BottomSheet.Root>
      <BottomSheet.Root defaultOpen={first === "nested"}>
        {opener("겹치기")}
        <BottomSheet.Content title="정렬">
          <BottomSheet.Body>
            <Places count={2} />
          </BottomSheet.Body>
          <BottomSheet.Footer>
            <BottomSheet.Root>
              <BottomSheet.Trigger render={<ActionButton size="large" variant="neutralWeak">거리 고르기</ActionButton>} />
              <BottomSheet.Content title="거리">
                <BottomSheet.Body>5km 안에서만 찾아요.</BottomSheet.Body>
                <BottomSheet.Footer>
                  <BottomSheet.Close render={<ActionButton size="large">적용</ActionButton>} />
                </BottomSheet.Footer>
              </BottomSheet.Content>
            </BottomSheet.Root>
          </BottomSheet.Footer>
        </BottomSheet.Content>
      </BottomSheet.Root>
    </div>
  );
}
