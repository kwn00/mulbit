import { useState } from "react";
import { ActionButton, AlertDialog, Menu } from "@mulbit/react";

export default function Confirm() {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <Menu.Root>
        <Menu.Trigger render={<ActionButton variant="glass">앨범 관리</ActionButton>} />
        <Menu.Content align="center">
          <Menu.Item>이름 바꾸기</Menu.Item>
          <Menu.Item>표지 고르기</Menu.Item>
          <Menu.Separator />
          <Menu.Item tone="critical" onClick={() => setAsking(true)}>
            앨범 삭제
          </Menu.Item>
        </Menu.Content>
      </Menu.Root>
      <AlertDialog.Root open={asking} onOpenChange={setAsking}>
        <AlertDialog.Content title="앨범을 삭제할까요?" description="사진 48장은 보관함에 그대로 남아요.">
          <AlertDialog.Cancel />
          <AlertDialog.Action tone="critical">앨범 삭제</AlertDialog.Action>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </>
  );
}
