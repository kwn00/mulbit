import { useState } from "react";
import { ActionButton } from "../../../src/components/action-button/index.ts";
import { AlertDialog } from "../../../src/components/alert-dialog/index.ts";
import { CloseIcon } from "../../../src/icons.tsx";

/** `&open=labels` opens one of them at once. */
const first = new URLSearchParams(location.search).get("open") ?? "delete";
const opener = (label: string) => <AlertDialog.Trigger render={<ActionButton variant="glass">{label}</ActionButton>} />;
const wait = (time: number) => new Promise((done) => setTimeout(done, time));

export default function Scene() {
  const [said, say] = useState("");
  return (
    <div style={{ padding: 24, display: "flex", gap: 12, flexWrap: "wrap" }}>
      <AlertDialog.Root defaultOpen={first === "delete"}>
        {opener("삭제")}
        <AlertDialog.Content title="사진 12장을 삭제할까요?" description="최근 삭제한 항목에서 30일 동안 되살릴 수 있어요.">
          <AlertDialog.Cancel />
          <AlertDialog.Action tone="critical" onClick={() => say("삭제함")}>
            삭제
          </AlertDialog.Action>
        </AlertDialog.Content>
      </AlertDialog.Root>
      <AlertDialog.Root defaultOpen={first === "labels"}>
        {opener("긴 버튼")}
        <AlertDialog.Content title="모든 기기에서 로그아웃할까요?" description="다시 쓰려면 기기마다 새로 로그인해야 해요.">
          <AlertDialog.Cancel>지금은 하지 않을게요</AlertDialog.Cancel>
          <AlertDialog.Action>모든 기기에서 로그아웃</AlertDialog.Action>
        </AlertDialog.Content>
      </AlertDialog.Root>
      <AlertDialog.Root>
        {opener("기다리기")}
        <AlertDialog.Content title="계정을 닫을까요?" description="기록과 결제 정보가 모두 지워지고, 되돌릴 수 없어요.">
          <AlertDialog.Cancel />
          <AlertDialog.Action tone="critical" onClick={() => wait(1200).then(() => say("닫음"))}>
            계정 닫기
          </AlertDialog.Action>
        </AlertDialog.Content>
      </AlertDialog.Root>
      <AlertDialog.Root>
        {opener("실패")}
        <AlertDialog.Content title="초대를 보낼까요?" description="연결이 끊겨 있어서 실패하고, 창은 그대로 남아요.">
          <AlertDialog.Cancel />
          <AlertDialog.Action
            onClick={async () => {
              await wait(600);
              say("실패함");
              return false;
            }}
          >
            보내기
          </AlertDialog.Action>
        </AlertDialog.Content>
      </AlertDialog.Root>
      <AlertDialog.Root defaultOpen={first === "single"}>
        {opener("한 가지 답")}
        <AlertDialog.Content title="업데이트가 끝났어요" description="앱을 다시 열면 새 버전으로 시작해요.">
          <AlertDialog.Action />
        </AlertDialog.Content>
      </AlertDialog.Root>
      <AlertDialog.Root defaultOpen={first === "anchored"}>
        <AlertDialog.Trigger render={<ActionButton variant="glass" icon={<CloseIcon />} aria-label="닫기" />} />
        <AlertDialog.Content anchored title="쓰던 글을 저장할까요?" description="저장하지 않으면 되살릴 수 없어요.">
          <AlertDialog.Cancel>계속 쓰기</AlertDialog.Cancel>
          <AlertDialog.Action onClick={() => wait(1200).then(() => say("저장함"))}>임시 저장</AlertDialog.Action>
          <AlertDialog.Action tone="critical" onClick={() => say("버림")}>
            저장하지 않고 닫기
          </AlertDialog.Action>
        </AlertDialog.Content>
      </AlertDialog.Root>
      <output>{said}</output>
    </div>
  );
}
