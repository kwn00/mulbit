import { useState } from "react";
import { ActionButton } from "../../../src/components/action-button/index.ts";
import { Menu } from "../../../src/components/menu/index.ts";
import { MoreIcon } from "../../../src/icons.tsx";

/** `&open=main|settings|small|long` opens one of them at once. */
const open = new URLSearchParams(location.search).get("open");

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const Pen = icon("M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3 3L8 18.500 4 20zM14.500 6l3.500 3.500");
const Copy = icon("M9 9h10v10a1.500 1.500 0 0 1-1.500 1.500h-7A1.500 1.500 0 0 1 9 19V9zM15 6V5a1.500 1.500 0 0 0-1.500-1.500h-7A1.500 1.500 0 0 0 5 5v9A1.500 1.500 0 0 0 6.500 15.500");
const Folder = icon("M3.500 7A1.500 1.500 0 0 1 5 5.500h4l2 2.500h8A1.500 1.500 0 0 1 20.500 9.500V17A1.500 1.500 0 0 1 19 18.500H5A1.500 1.500 0 0 1 3.500 17V7z");
const Trash = icon("M5 7h14M10 4h4M7 7l.8 12a1 1 0 0 0 1 1h6.400a1 1 0 0 0 1-1L17 7M10.500 11v5M13.500 11v5");
const Share = icon("M12 15V4M8 7.500L12 3.500l4 4M6 12v7a1.500 1.500 0 0 0 1.500 1.500h9A1.500 1.500 0 0 0 18 19v-7");

export default function Scene() {
  const [sort, setSort] = useState("recent");
  return (
    <div style={{ padding: 24, display: "flex", gap: 12, justifyContent: "space-between", alignItems: "start" }}>
      <Menu.Root defaultOpen={open === "main"}>
        <Menu.Trigger render={<ActionButton variant="glass">편집</ActionButton>} />
        <Menu.Content>
          <Menu.Item prefixIcon={Pen} suffix="⌘R">
            이름 바꾸기
          </Menu.Item>
          <Menu.Item prefixIcon={Copy} suffix="⌘D">
            복제
          </Menu.Item>
          <Menu.Sub>
            <Menu.SubTrigger prefixIcon={Folder}>폴더로 옮기기</Menu.SubTrigger>
            <Menu.SubContent>
              <Menu.Item>여행</Menu.Item>
              <Menu.Item>영수증</Menu.Item>
              <Menu.Item>나중에 읽을 글</Menu.Item>
              <Menu.Separator />
              <Menu.Item>새 폴더</Menu.Item>
            </Menu.SubContent>
          </Menu.Sub>
          <Menu.Item prefixIcon={Share} description="링크가 있는 사람은 누구나 볼 수 있어요">
            공유 링크 만들기
          </Menu.Item>
          <Menu.Item prefixIcon={Pen} disabled suffix="⌘L">
            잠금
          </Menu.Item>
          <Menu.Separator />
          <Menu.Item prefixIcon={Trash} tone="critical">
            삭제
          </Menu.Item>
        </Menu.Content>
      </Menu.Root>

      <Menu.Root defaultOpen={open === "settings"}>
        <Menu.Trigger render={<ActionButton variant="glass">보기</ActionButton>} />
        <Menu.Content>
          <Menu.RadioGroup label="정렬" value={sort} onValueChange={setSort}>
            <Menu.RadioItem value="recent">최근에 고친 순</Menu.RadioItem>
            <Menu.RadioItem value="name">이름순</Menu.RadioItem>
            <Menu.RadioItem value="size">크기순</Menu.RadioItem>
          </Menu.RadioGroup>
          <Menu.Separator />
          <Menu.Group label="표시">
            <Menu.CheckboxItem defaultChecked>미리보기</Menu.CheckboxItem>
            <Menu.CheckboxItem description="이름이 점으로 시작하는 파일">숨긴 파일</Menu.CheckboxItem>
          </Menu.Group>
          <Menu.Separator />
          <Menu.LinkItem href="#help">도움말</Menu.LinkItem>
        </Menu.Content>
      </Menu.Root>

      <Menu.Root defaultOpen={open === "small"}>
        <Menu.Trigger render={<ActionButton size="small">작게</ActionButton>} />
        <Menu.Content size="small">
          <Menu.Group label="파일">
            <Menu.Item prefixIcon={Pen} suffix="⌘R">
              이름 바꾸기
            </Menu.Item>
            <Menu.Item prefixIcon={Copy} suffix="⌘D">
              복제
            </Menu.Item>
            <Menu.Sub>
              <Menu.SubTrigger prefixIcon={Folder} suffix="여행">
                폴더
              </Menu.SubTrigger>
              <Menu.SubContent>
                <Menu.Item>여행</Menu.Item>
                <Menu.Item>영수증</Menu.Item>
              </Menu.SubContent>
            </Menu.Sub>
          </Menu.Group>
          <Menu.Separator />
          <Menu.Item prefixIcon={Trash} tone="critical" suffix="⌫">
            삭제
          </Menu.Item>
        </Menu.Content>
      </Menu.Root>

      <Menu.Root defaultOpen={open === "long"}>
        <Menu.Trigger render={<ActionButton variant="glass" icon={<MoreIcon />} aria-label="더 보기" />} />
        <Menu.Content align="end">
          <Menu.Item>아주 길어서 한 줄에 다 들어가지 않고 다음 줄로 넘어가는 한국어 이름표</Menu.Item>
          {Array.from({ length: 30 }, (_, index) => (
            <Menu.Item key={index}>{index + 1}월 기록</Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Root>
    </div>
  );
}
