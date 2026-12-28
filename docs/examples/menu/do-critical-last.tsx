import { useState } from "react";
import { Menu } from "@mulbit/react";

/** A menu that is always open, in the picture and not over the page. */
export default function DoCriticalLast() {
  const [stage, setStage] = useState<HTMLElement | null>(null);
  return (
    <div ref={setStage} inert style={{ position: "relative", isolation: "isolate", width: 200, height: 169 }}>
      <Menu.Root open modal={false}>
        <Menu.Trigger style={{ position: "absolute", insetInline: 0, top: 0, height: 0, padding: 0, border: 0 }} />
        <Menu.Content container={stage} size="small" sideOffset={0} style={{ width: 200 }}>
          <Menu.Item>이름 바꾸기</Menu.Item>
          <Menu.Item>복제</Menu.Item>
          <Menu.Item>공유</Menu.Item>
          <Menu.Separator />
          <Menu.Item tone="critical">삭제</Menu.Item>
        </Menu.Content>
      </Menu.Root>
    </div>
  );
}
