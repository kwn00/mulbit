import { useState } from "react";
import { ActionButton, AlertDialog, List, ListItem } from "@mulbit/react";

export default function Controlled() {
  const [devices, setDevices] = useState(["거실 태블릿", "작업실 노트북", "예전 휴대폰"]);
  const [asking, setAsking] = useState(false);
  const [chosen, setChosen] = useState("");

  return (
    <>
      {/* 누른 버튼이 줄과 함께 사라지면 초점이 이 목록으로 옵니다. */}
      <List tabIndex={-1} variant="inset" aria-label="로그인한 기기" style={{ width: "min(100%, 360px)" }}>
        <ListItem title="이 기기" description="지금 쓰고 있어요" />
        {devices.map((device) => (
          <ListItem
            key={device}
            title={device}
            suffix={
              <ActionButton
                variant="neutralWeak"
                size="small"
                aria-label={`${device} 로그아웃`}
                onClick={() => {
                  setChosen(device);
                  setAsking(true);
                }}
              >
                로그아웃
              </ActionButton>
            }
          />
        ))}
      </List>
      <AlertDialog.Root open={asking} onOpenChange={setAsking}>
        <AlertDialog.Content title={`${chosen}에서 로그아웃할까요?`} description="그 기기에서 다시 로그인해야 해요.">
          <AlertDialog.Cancel />
          <AlertDialog.Action onClick={() => setDevices(devices.filter((device) => device !== chosen))}>로그아웃</AlertDialog.Action>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </>
  );
}
