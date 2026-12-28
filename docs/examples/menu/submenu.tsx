import { useState } from "react";
import { ActionButton, Card, CardHeader, Menu } from "@mulbit/react";

const folders = ["여행", "영수증", "나중에 읽을 글"];
const More = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
    <path d="M5 12h.01M12 12h.01M19 12h.01" />
  </svg>
);

export default function Submenu() {
  const [folder, setFolder] = useState("여행");
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <CardHeader
        title="항공권 예약 확인"
        description={`${folder} 폴더에 있어요`}
        trailing={
          <Menu.Root>
            <Menu.Trigger render={<ActionButton variant="ghost" size="small" icon={More} aria-label="메일 관리" />} />
            <Menu.Content align="end">
              <Menu.Item>답장</Menu.Item>
              <Menu.Item>전달</Menu.Item>
              <Menu.Sub>
                <Menu.SubTrigger suffix={folder}>폴더 옮기기</Menu.SubTrigger>
                <Menu.SubContent>
                  <Menu.RadioGroup value={folder} onValueChange={setFolder}>
                    {folders.map((name) => (
                      <Menu.RadioItem key={name} value={name} closeOnClick>
                        {name}
                      </Menu.RadioItem>
                    ))}
                  </Menu.RadioGroup>
                </Menu.SubContent>
              </Menu.Sub>
            </Menu.Content>
          </Menu.Root>
        }
      />
    </Card>
  );
}
