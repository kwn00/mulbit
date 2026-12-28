import { useState } from "react";
import { Menu } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const Pen = icon("M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3 3L8 18.500zM14.500 6l3.500 3.500");
const Copy = icon("M9 9h10v11H9zM15 5.500V4H5v11h1.500");
const Share = icon("M12 15V4M8 7.500l4-4 4 4M6 12v8h12v-8");
const Trash = icon("M5 7h14M10 4h4M7 7l.8 13h8.400L17 7M10.500 11v5M13.500 11v5");

/** A menu that is always open, in the picture and not over the page. */
export default function DoEveryIcon() {
  const [stage, setStage] = useState<HTMLElement | null>(null);
  return (
    <div ref={setStage} inert style={{ position: "relative", isolation: "isolate", width: 200, height: 160 }}>
      <Menu.Root open modal={false}>
        <Menu.Trigger style={{ position: "absolute", insetInline: 0, top: 0, height: 0, padding: 0, border: 0 }} />
        <Menu.Content container={stage} size="small" sideOffset={0} style={{ width: 200 }}>
          <Menu.Item prefixIcon={Pen}>이름 바꾸기</Menu.Item>
          <Menu.Item prefixIcon={Copy}>복제</Menu.Item>
          <Menu.Item prefixIcon={Share}>공유</Menu.Item>
          <Menu.Item prefixIcon={Trash} tone="critical">삭제</Menu.Item>
        </Menu.Content>
      </Menu.Root>
    </div>
  );
}
