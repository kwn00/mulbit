import { useRef, useState } from "react";
import { ActionButton, AlertDialog, Text } from "@mulbit/react";

const wait = (time: number) => new Promise((done) => setTimeout(done, time));

export default function Failure() {
  const [failed, setFailed] = useState(false);
  const tries = useRef(0);

  async function send() {
    await wait(1000);
    // 처음 한 번은 연결이 끊긴 것처럼 실패합니다.
    const sent = ++tries.current % 2 === 0;
    setFailed(!sent);
    return sent;
  }

  return (
    <AlertDialog.Root onOpenChange={(open) => open && setFailed(false)}>
      <AlertDialog.Trigger render={<ActionButton variant="glass">초대장 보내기</ActionButton>} />
      <AlertDialog.Content
        title="초대장을 24명에게 보낼까요?"
        description={
          failed ? (
            <Text role="alert" tone="critical">
              연결이 끊겨 보내지 못했어요. 다시 시도해주세요.
            </Text>
          ) : (
            "보낸 뒤에는 내용을 고칠 수 없어요."
          )
        }
      >
        <AlertDialog.Cancel />
        <AlertDialog.Action onClick={send}>{failed ? "다시 보내기" : "보내기"}</AlertDialog.Action>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
}
