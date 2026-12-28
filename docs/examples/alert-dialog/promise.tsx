import { useState } from "react";
import { ActionButton, AlertDialog, Card, CardFooter, CardHeader, Text } from "@mulbit/react";

// 서버가 답하는 데 걸리는 시간을 흉내 냅니다.
const wait = (time: number) => new Promise((done) => setTimeout(done, time));

export default function WaitForIt() {
  const [code, setCode] = useState(4821);

  async function renew() {
    await wait(1500);
    setCode((code) => ((code * 7) % 9000) + 1000);
  }

  return (
    <Card style={{ width: "min(100%, 320px)" }}>
      <CardHeader
        title="초대 번호"
        description="아는 사람은 누구나 들어올 수 있어요."
        trailing={
          <Text textStyle="t7" weight="semibold">
            {code}
          </Text>
        }
      />
      <CardFooter>
        <AlertDialog.Root>
          <AlertDialog.Trigger render={<ActionButton variant="neutralWeak" fullWidth>번호 바꾸기</ActionButton>} />
          <AlertDialog.Content title="초대 번호를 바꿀까요?" description="지금 번호는 바로 쓸 수 없게 돼요.">
            <AlertDialog.Cancel />
            <AlertDialog.Action onClick={renew}>번호 바꾸기</AlertDialog.Action>
          </AlertDialog.Content>
        </AlertDialog.Root>
      </CardFooter>
    </Card>
  );
}
