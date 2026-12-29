import type { ReactNode } from "react";
import { ActionButton } from "../../../src/components/action-button/index.ts";
import { AlertDialog } from "../../../src/components/alert-dialog/index.ts";
import { Badge } from "../../../src/components/badge/index.ts";
import { Checkbox } from "../../../src/components/checkbox/index.ts";
import { ComboboxField } from "../../../src/components/combobox/index.ts";
import { DateField } from "../../../src/components/date-field/index.ts";
import { Dialog } from "../../../src/components/dialog/index.ts";
import { Popover } from "../../../src/components/popover/index.ts";
import { TextField } from "../../../src/components/text-field/index.ts";

/** `&open=form` opens one of them at once. */
const first = new URLSearchParams(location.search).get("open") ?? "long";
const opener = (label: string) => <Dialog.Trigger render={<ActionButton variant="glass">{label}</ActionButton>} />;
const paragraphs = [
  "작은 배가 지나간 자리에는 한동안 물결이 남아요. 물결은 서로 겹치고, 겹친 자리마다 빛이 조금 더 크게 휘어요.",
  "유리도 비슷해요. 가운데는 거의 그대로 비치지만 둥글게 깎인 가장자리로 갈수록 뒤에 있는 것이 안쪽으로 당겨져 보여요.",
  "그래서 글자는 가운데에 두고 가장자리는 비워 둬요. 가장자리가 비어 있어야 유리의 두께가 느껴지고, 무엇이 위에 떠 있는지도 바로 알 수 있어요.",
  "화면이 작아지면 글이 길어져요. 제목과 버튼은 제자리에 있고 가운데만 움직여요. 더 읽을 것이 남아 있는 쪽은 부드럽게 흐려져요.",
  "투명도를 줄여 달라고 설정한 사람에게는 유리가 불투명한 판으로 바뀌어요. 움직임을 줄여 달라고 한 사람에게는 그 자리에서 나타나고 사라져요.",
  "마지막 문단이에요. 여기까지 오면 아래쪽은 더 흐려지지 않아요.",
];

function Form({ name, label, children }: { name: string; label: string; children?: ReactNode }) {
  return (
    <Dialog.Root defaultOpen={first === name}>
      {opener(label)}
      <Dialog.Content title="앨범 이름 바꾸기" description="함께 보는 사람에게도 바뀐 이름으로 보여요.">
        <form onSubmit={(event) => event.preventDefault()}>
          <Dialog.Body>
            <TextField label="이름" defaultValue="여름 바다" maxCount={20} clearable />
            {children}
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close render={<ActionButton variant="neutralWeak">취소</ActionButton>} />
            <Dialog.Close render={<ActionButton>저장</ActionButton>} />
          </Dialog.Footer>
        </form>
      </Dialog.Content>
    </Dialog.Root>
  );
}

export default function Scene() {
  return (
    <div style={{ padding: 24, display: "flex", gap: 12, flexWrap: "wrap" }}>
      <Form name="form" label="입력" />
      <Form name="nested" label="겹치기">
        <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
          <Dialog.Root>
            <Dialog.Trigger render={<ActionButton variant="neutralWeak" size="small">하나 더</ActionButton>} />
            <Dialog.Content size="small" title="위에 뜬 창" description="아래에 있는 창은 한 걸음 물러나요.">
              <Dialog.Footer>
                <Dialog.Close render={<ActionButton>알겠어요</ActionButton>} />
              </Dialog.Footer>
            </Dialog.Content>
          </Dialog.Root>
          <AlertDialog.Root>
            <AlertDialog.Trigger render={<ActionButton variant="neutralWeak" size="small">앨범 삭제</ActionButton>} />
            <AlertDialog.Content title="앨범을 삭제할까요?" description="사진은 보관함에 남아 있어요.">
              <AlertDialog.Cancel />
              <AlertDialog.Action tone="critical">삭제</AlertDialog.Action>
            </AlertDialog.Content>
          </AlertDialog.Root>
        </div>
      </Form>
      <Form name="fields" label="칸이 많은 창">
        <DateField label="날짜" defaultValue="2026-05-14" />
        <ComboboxField label="장소" options={["나루", "바다", "호수"].map((name) => ({ value: name, label: name }))} />
        <Popover.Root>
          <Popover.Trigger render={<ActionButton variant="neutralWeak" size="small">안내</ActionButton>} />
          <Popover.Content title="안내">사진은 보관함에도 남아 있어요.</Popover.Content>
        </Popover.Root>
      </Form>
      <Dialog.Root defaultOpen={first === "long"}>
        {opener("긴 글")}
        <Dialog.Content title="물빛은 어떻게 보이나요" description="읽는 데 1분쯤 걸려요.">
          <Dialog.Body>
            {paragraphs.map((paragraph) => (
              <p key={paragraph} style={{ margin: "0 0 14px", wordBreak: "keep-all" }}>
                {paragraph}
              </p>
            ))}
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close render={<ActionButton variant="neutralWeak">닫기</ActionButton>} />
            <Dialog.Close render={<ActionButton>다음 글</ActionButton>} />
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
      <Dialog.Root defaultOpen={first === "terms"}>
        {opener("약관")}
        <Dialog.Content title="이용 약관">
          <Dialog.Body>
            {paragraphs.map((paragraph) => (
              <p key={paragraph} style={{ margin: "0 0 14px" }}>
                {paragraph}
              </p>
            ))}
            <Checkbox label="모두 읽었어요" />
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close render={<ActionButton>닫기</ActionButton>} />
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
      <Dialog.Root defaultOpen={first === "labels"}>
        {opener("긴 버튼")}
        <Dialog.Content
          size="small"
          title="저장하지 않은 내용이 있는데 그래도 이 화면에서 나갈까요?"
          description="나가면 지금까지 적은 내용이 사라져요."
          showCloseButton={false}
        >
          <Dialog.Footer>
            <Dialog.Close render={<ActionButton variant="neutralWeak">계속 작성하기</ActionButton>} />
            <Dialog.Close render={<ActionButton variant="criticalSolid">저장하지 않고 나가기</ActionButton>} />
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
      <Dialog.Root defaultOpen={first === "beside"}>
        {opener("값 옆의 버튼")}
        <Dialog.Content title="주문할까요?">
          <Dialog.Footer>
            <div>
              32,000원
              <br />
              배송비 3,000원 따로
              <br />
              내일 도착
            </div>
            <Dialog.Close render={<ActionButton>결제하기</ActionButton>} />
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
      <Dialog.Root defaultOpen={first === "stacked"}>
        {opener("쌓은 버튼")}
        <Dialog.Content title="언제 할까요?">
          <Dialog.Footer style={{ flexDirection: "column" }}>
            <Dialog.Close render={<ActionButton variant="neutralWeak" style={{ flex: "none" }}>나중에</ActionButton>} />
            <Dialog.Close render={<ActionButton style={{ flex: "none" }}>지금</ActionButton>} />
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
      <Dialog.Root defaultOpen={first === "centred"}>
        {opener("가운데 버튼")}
        <Dialog.Content title="주문할까요?">
          <Dialog.Footer style={{ alignItems: "center" }}>
            <div>
              32,000원
              <br />
              배송비 3,000원 따로
              <br />
              내일 도착
            </div>
            <Dialog.Close render={<ActionButton>결제하기</ActionButton>} />
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
      <Dialog.Root defaultOpen={first === "counted"}>
        {opener("개수가 있는 버튼")}
        <Dialog.Content size="small" title="담을까요?">
          <Dialog.Footer>
            <Dialog.Close render={<ActionButton variant="neutralWeak">취소</ActionButton>} />
            <Dialog.Close
              render={
                <ActionButton>
                  담기 <Badge>12</Badge>
                </ActionButton>
              }
            />
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
      <Dialog.Root defaultOpen={first === "boxed"}>
        {opener("상자 안의 버튼")}
        <Dialog.Content size="small" title="지금 시작할까요?">
          <Dialog.Footer>
            <div style={{ display: "flex", gap: 8 }}>
              <Dialog.Close render={<ActionButton variant="neutralWeak" style={{ flex: 1 }}>나중에 다시 하기</ActionButton>} />
              <Dialog.Close render={<ActionButton style={{ flex: 1 }}>지금 바로 시작하기</ActionButton>} />
            </div>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
      <Dialog.Root defaultOpen={first === "large"}>
        {opener("큰 창")}
        <Dialog.Content size="large" title="큰 창">
          <Dialog.Body>{paragraphs[0]}</Dialog.Body>
        </Dialog.Content>
      </Dialog.Root>
    </div>
  );
}
