import { ActionButton } from "../../../src/components/action-button/index.ts";
import { Dialog } from "../../../src/components/dialog/index.ts";
import { Popover } from "../../../src/components/popover/index.ts";
import { Slider } from "../../../src/components/slider/index.ts";
import { Switch } from "../../../src/components/switch/index.ts";
import { TextField } from "../../../src/components/text-field/index.ts";

/** `&open=form` opens one of them at once. */
const first = new URLSearchParams(location.search).get("open") ?? "settings";
const opener = (label: string) => <Popover.Trigger render={<ActionButton variant="glass">{label}</ActionButton>} />;
const long = "물결이 겹친 자리마다 빛이 조금 더 크게 휘어요. 가운데는 거의 그대로 비치지만 가장자리로 갈수록 뒤에 있는 것이 안쪽으로 당겨져 보여요. ";

export default function Scene() {
  return (
    <div style={{ minHeight: "100vh", boxSizing: "border-box", padding: 24, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div style={{ display: "flex", gap: 12, justifyContent: "space-between", flexWrap: "wrap" }}>
        <Popover.Root defaultOpen={first === "settings"}>
          {opener("보기 설정")}
          <Popover.Content title="보기 설정" description="이 기기에서만 바뀌어요." align="start">
            <div style={{ display: "grid", gap: 16, paddingTop: 4 }}>
              <Switch label="날짜 표시" labelPosition="start" size="small" defaultChecked />
              <Switch label="자동 재생" labelPosition="start" size="small" />
            </div>
          </Popover.Content>
        </Popover.Root>
        <Popover.Root defaultOpen={first === "text"}>
          {opener("설명")}
          <Popover.Content
            title="공유 링크는 어떻게 만드나요?"
            description="링크를 아는 사람은 누구나 볼 수 있어요. 언제든 끌 수 있고, 끄면 링크는 바로 쓸 수 없게 돼요."
            showCloseButton
          />
        </Popover.Root>
        <Popover.Root defaultOpen={first === "long"}>
          {opener("긴 글")}
          <Popover.Content title="물빛" align="end">
            {long.repeat(8)}
          </Popover.Content>
        </Popover.Root>
        <Popover.Root defaultOpen={first === "end"}>
          {opener("끝에 버튼")}
          <Popover.Content title="다 읽고 나서" align="end">
            {long.repeat(8)}
            <Popover.Close render={<ActionButton size="small" variant="neutralWeak">다 읽었어요</ActionButton>} />
          </Popover.Content>
        </Popover.Root>
        <Popover.Root defaultOpen={first === "sound"}>
          {opener("소리")}
          <Popover.Content title="소리" align="end">
            <Slider aria-label="소리 크기" defaultValue={60} />
          </Popover.Content>
        </Popover.Root>
      </div>
      <div style={{ display: "flex", gap: 12, justifyContent: "space-between", flexWrap: "wrap" }}>
        <Popover.Root defaultOpen={first === "form"}>
          {opener("입력")}
          <Popover.Content title="링크 추가" material="thick" align="start">
            <div style={{ display: "grid", gap: 12 }}>
              <TextField aria-label="주소" size="medium" placeholder="https://" />
              <Popover.Close render={<ActionButton fullWidth>추가</ActionButton>} />
            </div>
          </Popover.Content>
        </Popover.Root>
        <Popover.Root defaultOpen={first === "side"}>
          {opener("옆으로")}
          <Popover.Content title="옆으로 열려요" side="inline-start">
            <Dialog.Root>
              <Dialog.Trigger render={<ActionButton size="small" variant="neutralWeak">창 열기</ActionButton>} />
              <Dialog.Content size="small" title="팝오버 위의 창" description="팝오버보다 위에 떠야 해요." />
            </Dialog.Root>
          </Popover.Content>
        </Popover.Root>
      </div>
    </div>
  );
}
