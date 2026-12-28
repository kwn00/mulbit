import { FloatingActionButton, Menu } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const Plus = icon("M12 5v14M5 12h14");
const Pen = icon("M4.5 19.5l1-4L16 5a2.1 2.1 0 0 1 3 3L8.5 18.5zM14 7l3 3");
const Camera = icon("M4 8h3.5L9 5.5h6L16.5 8H20v11H4zM12 16.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z");
const Mic = icon("M12 14.5a3 3 0 0 0 3-3v-5a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zM5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3");

export default function WithMenu() {
  return (
    <Menu.Root>
      <Menu.Trigger render={<FloatingActionButton icon={Plus} label="추가하기" />} />
      <Menu.Content side="top" align="end">
        <Menu.Item prefixIcon={Pen}>글 쓰기</Menu.Item>
        <Menu.Item prefixIcon={Camera}>사진 찍기</Menu.Item>
        <Menu.Item prefixIcon={Mic}>소리 녹음하기</Menu.Item>
      </Menu.Content>
    </Menu.Root>
  );
}
